import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';
import { config } from '../config';
import { AppError } from '../utils/AppError';

type ProcesarCargoCulqiPayload = {
  ordenId: number;
  email: string;
  token: string;
  installments?: number;
};

type ProcesarCargoSimuladoPayload = {
  ordenId: number;
  email: string;
  cardNumber: string;
  cardHolder?: string;
};

type CulqiErrorResponse = {
  merchant_message?: string;
  user_message?: string;
  type?: string;
  code?: string;
  object?: string;
  [key: string]: unknown;
};

type CulqiChargeResponse = {
  id?: string;
  amount?: number;
  currency?: string;
  currency_code?: string;
  reference_code?: string;
  response_code?: string;
  merchant_message?: string;
  user_message?: string;
  source?: {
    iin?: {
      card_brand?: string;
      card_type?: string;
    };
  };
  [key: string]: unknown;
};

function toJsonValue(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

function getErrorMessage(payload: CulqiErrorResponse) {
  return String(payload.user_message || payload.merchant_message || payload.type || payload.code || 'No se pudo procesar el pago con Culqi');
}

async function getClienteIdByUsuarioId(usuarioId: number) {
  const cliente = await prisma.cli_clientes.findUnique({ where: { usuario_id: usuarioId } });

  if (!cliente) {
    throw new AppError('Cliente no encontrado', 404);
  }

  return cliente.id;
}

export const pagoService = {
  async getCulqiConfig() {
    return {
      publicKey: config.CULQI.PUBLIC_KEY,
      enabled: Boolean(config.CULQI.PUBLIC_KEY && config.CULQI.SECRET_KEY),
    };
  },

  async obtenerPagoOrden(usuarioId: number, ordenId: number) {
    const clienteId = await getClienteIdByUsuarioId(usuarioId);

    const orden = await prisma.ord_ordenes.findFirst({
      where: { id: ordenId, cliente_id: clienteId },
      include: {
        pagos: {
          orderBy: { created_at: 'desc' },
          take: 1,
          include: {
            transacciones: {
              orderBy: { created_at: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    if (!orden) {
      throw new AppError('Orden no encontrada', 404);
    }

    return {
      ordenId: orden.id,
      codigo: orden.codigo,
      total: Number(orden.total),
      metodoPago: orden.metodo_pago,
      pago: orden.pagos[0] ?? null,
    };
  },

  async procesarCargoCulqi(usuarioId: number, payload: ProcesarCargoCulqiPayload) {
    if (!config.CULQI.SECRET_KEY) {
      throw new AppError('Culqi no está configurado en el servidor', 500);
    }

    const clienteId = await getClienteIdByUsuarioId(usuarioId);

    const orden = await prisma.ord_ordenes.findFirst({
      where: { id: payload.ordenId, cliente_id: clienteId },
      include: {
        cliente: {
          include: {
            usuario: {
              select: {
                nombre: true,
                apellido: true,
                email: true,
                telefono: true,
              },
            },
          },
        },
        direccion_envio: true,
        pagos: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
    });

    if (!orden) {
      throw new AppError('Orden no encontrada', 404);
    }

    if (orden.metodo_pago !== 'tarjeta') {
      throw new AppError('La orden no fue creada para pago con tarjeta', 400);
    }

    const pagoActual = orden.pagos[0] ?? await prisma.ord_pagos.create({
      data: {
        orden_id: orden.id,
        monto: orden.total,
        metodo_pago: orden.metodo_pago,
        estado: 'pendiente',
      },
    });

    if (pagoActual.estado === 'pagado') {
      return {
        ordenId: orden.id,
        codigo: orden.codigo,
        estado: 'pagado',
        referencia: pagoActual.referencia,
      };
    }

    const amount = Math.round(Number(orden.total) * 100);
    const installments = payload.installments && payload.installments > 0 ? payload.installments : 0;

    const culqiResponse = await fetch(`${config.CULQI.API_URL}/charges`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.CULQI.SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency_code: 'PEN',
        email: payload.email,
        source_id: payload.token,
        installments,
        description: `Orden ${orden.codigo}`,
        metadata: {
          order_id: String(orden.id),
          order_code: orden.codigo,
        },
        antifraud_details: {
          address: orden.direccion_envio.direccion_linea1,
          address_city: orden.direccion_envio.ciudad,
          country_code: 'PE',
          first_name: orden.cliente.usuario.nombre || orden.direccion_envio.nombre_completo?.split(' ')[0] || 'Cliente',
          last_name: orden.cliente.usuario.apellido || '',
          phone_number: orden.direccion_envio.telefono || orden.cliente.usuario.telefono || undefined,
        },
      }),
    });

    const culqiPayload = await culqiResponse.json() as CulqiChargeResponse | CulqiErrorResponse;

    if (!culqiResponse.ok) {
      await prisma.$transaction(async (tx) => {
        await tx.ord_pagos.update({
          where: { id: pagoActual.id },
          data: {
            estado: 'rechazado',
          },
        });

        await tx.ord_transacciones_pago.create({
          data: {
            pago_id: pagoActual.id,
            gateway_respuesta: toJsonValue(culqiPayload),
          },
        });
      });

      throw new AppError(getErrorMessage(culqiPayload), 400);
    }

    const charge = culqiPayload as CulqiChargeResponse;
    const fechaPago = new Date();
    const referencia = charge.reference_code || charge.id || pagoActual.referencia;

    await prisma.$transaction(async (tx) => {
      await tx.ord_pagos.update({
        where: { id: pagoActual.id },
        data: {
          estado: 'pagado',
          referencia,
          fecha_pago: fechaPago,
        },
      });

      await tx.ord_transacciones_pago.upsert({
        where: { transaccion_id: charge.id || `culqi-${orden.id}-${fechaPago.getTime()}` },
        update: {
          pago_id: pagoActual.id,
          gateway_respuesta: toJsonValue(charge),
        },
        create: {
          pago_id: pagoActual.id,
          transaccion_id: charge.id || `culqi-${orden.id}-${fechaPago.getTime()}`,
          gateway_respuesta: toJsonValue(charge),
        },
      });

      await tx.ord_ordenes.update({
        where: { id: orden.id },
        data: {
          estado_id: 2,
          pago_referencia: referencia,
          fecha_pago: fechaPago,
        },
      });

      await tx.ord_historial_estados.create({
        data: {
          orden_id: orden.id,
          estado_id: 2,
          comentario: 'Pago confirmado con Culqi',
        },
      });
    });

    return {
      ordenId: orden.id,
      codigo: orden.codigo,
      estado: 'pagado',
      referencia,
      chargeId: charge.id || null,
      monto: Number(orden.total),
      moneda: charge.currency || charge.currency_code || 'PEN',
      message: String(charge.user_message || charge.merchant_message || 'Pago procesado correctamente'),
    };
  },

  async procesarCargoSimulado(usuarioId: number, payload: ProcesarCargoSimuladoPayload) {
    const clienteId = await getClienteIdByUsuarioId(usuarioId);

    const orden = await prisma.ord_ordenes.findFirst({
      where: { id: payload.ordenId, cliente_id: clienteId },
      include: {
        pagos: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
    });

    if (!orden) {
      throw new AppError('Orden no encontrada', 404);
    }

    if (orden.metodo_pago !== 'tarjeta') {
      throw new AppError('La orden no fue creada para pago con tarjeta', 400);
    }

    const pagoActual = orden.pagos[0] ?? await prisma.ord_pagos.create({
      data: {
        orden_id: orden.id,
        monto: orden.total,
        metodo_pago: orden.metodo_pago,
        estado: 'pendiente',
      },
    });

    if (pagoActual.estado === 'pagado') {
      return {
        ordenId: orden.id,
        codigo: orden.codigo,
        estado: 'pagado',
        referencia: pagoActual.referencia,
        message: 'La orden ya estaba pagada',
      };
    }

    const cardNumberSanitized = payload.cardNumber.replace(/\D/g, '');

    if (cardNumberSanitized.length < 13 || cardNumberSanitized.length > 19) {
      throw new AppError('Número de tarjeta inválido para simulación', 400);
    }

    const last4 = cardNumberSanitized.slice(-4);
    const brand = cardNumberSanitized.startsWith('4')
      ? 'VISA'
      : cardNumberSanitized.startsWith('5')
        ? 'MASTERCARD'
        : cardNumberSanitized.startsWith('3')
          ? 'AMEX'
          : 'TARJETA';

    const estadoSimulado = last4 === '0002'
      ? 'rechazado'
      : last4 === '0003'
        ? 'pendiente'
        : 'pagado';

    const fechaProceso = new Date();
    const referencia = `SIM-${orden.codigo}-${fechaProceso.getTime()}`;
    const transaccionId = `sim-${orden.id}-${fechaProceso.getTime()}`;
    const mensaje = estadoSimulado === 'pagado'
      ? 'Pago simulado aprobado'
      : estadoSimulado === 'pendiente'
        ? 'Pago simulado pendiente de validación manual'
        : 'Pago simulado rechazado';

    await prisma.$transaction(async (tx) => {
      await tx.ord_pagos.update({
        where: { id: pagoActual.id },
        data: {
          estado: estadoSimulado,
          referencia: estadoSimulado === 'pagado' ? referencia : pagoActual.referencia,
          fecha_pago: estadoSimulado === 'pagado' ? fechaProceso : pagoActual.fecha_pago,
        },
      });

      await tx.ord_transacciones_pago.create({
        data: {
          pago_id: pagoActual.id,
          transaccion_id: transaccionId,
          gateway_respuesta: toJsonValue({
            gateway: 'simulado',
            estado: estadoSimulado,
            email: payload.email,
            card_holder: payload.cardHolder || 'N/A',
            card_brand: brand,
            card_last4: last4,
            reference: referencia,
            processed_at: fechaProceso.toISOString(),
          }),
        },
      });

      if (estadoSimulado === 'pagado') {
        await tx.ord_ordenes.update({
          where: { id: orden.id },
          data: {
            estado_id: 2,
            pago_referencia: referencia,
            fecha_pago: fechaProceso,
          },
        });

        await tx.ord_historial_estados.create({
          data: {
            orden_id: orden.id,
            estado_id: 2,
            comentario: 'Pago confirmado en pasarela simulada',
          },
        });
      }
    });

    return {
      ordenId: orden.id,
      codigo: orden.codigo,
      estado: estadoSimulado,
      referencia: estadoSimulado === 'pagado' ? referencia : null,
      cardLast4: last4,
      cardBrand: brand,
      message: mensaje,
    };
  },
};
