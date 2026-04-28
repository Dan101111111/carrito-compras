import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../utils/AppError';

function calcularImpuestos(subtotal: number) { return subtotal * 0.18; }

const ESTADO_ENTREGADA = 5;
const ESTADO_CANCELADA = 6;

type CheckoutItem = {
  producto_id: number;
  cantidad: number;
};

type CheckoutDireccion = {
  nombre_completo: string;
  direccion_linea1: string;
  direccion_linea2?: string;
  ciudad: string;
  departamento?: string;
  codigo_postal?: string;
  telefono?: string;
};

async function generarCodigoOrden() {
  return `ORD-${Date.now()}`;
}

async function crearPagoPendiente(tx: Prisma.TransactionClient, ordenId: number, monto: number, metodoPago: string) {
  return tx.ord_pagos.create({
    data: {
      orden_id: ordenId,
      monto,
      metodo_pago: metodoPago,
      estado: 'pendiente',
    },
  });
}

function asegurarMetodoPagoTarjeta(metodoPago: string | null | undefined) {
  if (metodoPago !== 'tarjeta') {
    throw new AppError('Solo se permiten pagos con tarjeta en el checkout actual', 400);
  }
}

export const ordenService = {
  async listarMetodosEnvio() {
    return prisma.ord_metodos_envio.findMany({
      where: { activo: true },
      orderBy: { nombre: 'asc' },
    });
  },

  async crearOrdenDesdeCheckout(
    clienteId: number,
    usuarioId: number,
    payload: {
      items: CheckoutItem[];
      direccion?: CheckoutDireccion;
      direccionId?: number;
      metodoPago: string;
      metodoEnvioId?: number;
    }
  ) {
    asegurarMetodoPagoTarjeta(payload.metodoPago);

    const items = payload.items
      .map((item) => ({
        producto_id: Number(item.producto_id),
        cantidad: Number(item.cantidad),
      }))
      .filter((item) => item.producto_id > 0 && item.cantidad > 0);

    if (!items.length) {
      throw new AppError('No hay productos válidos para procesar la orden', 400);
    }

    const direccion = payload.direccion ? {
      nombre_completo: payload.direccion?.nombre_completo?.trim(),
      direccion_linea1: payload.direccion?.direccion_linea1?.trim(),
      direccion_linea2: payload.direccion?.direccion_linea2?.trim() || undefined,
      ciudad: payload.direccion?.ciudad?.trim(),
      departamento: payload.direccion?.departamento?.trim() || undefined,
      codigo_postal: payload.direccion?.codigo_postal?.trim() || undefined,
      telefono: payload.direccion?.telefono?.trim() || undefined,
    } : undefined;

    if (!payload.direccionId && (!direccion?.nombre_completo || !direccion?.direccion_linea1 || !direccion?.ciudad)) {
      throw new AppError('Completa los datos de envío requeridos', 400);
    }

    const productoIds = items.map((item) => item.producto_id);
    const productos = await prisma.cat_productos.findMany({
      where: { id: { in: productoIds }, activo: true },
      include: { stock: true },
    });

    if (productos.length !== productoIds.length) {
      throw new AppError('Uno o más productos no existen o están inactivos', 400);
    }

    const productosMap = new Map(productos.map((producto) => [producto.id, producto]));

    let subtotal = 0;
    const itemsOrden = items.map((item) => {
      const producto = productosMap.get(item.producto_id);

      if (!producto) {
        throw new AppError(`Producto inválido: ${item.producto_id}`, 400);
      }

      const stockFisico = producto.stock?.stock_fisico ?? 0;
      const stockReservado = producto.stock?.stock_reservado ?? 0;
      const stockDisponible = stockFisico - stockReservado;

      if (item.cantidad > stockDisponible) {
        throw new AppError(`Stock insuficiente para ${producto.nombre}. Disponible: ${stockDisponible}`, 400);
      }

      const precio = Number(producto.precio_venta);
      subtotal += precio * item.cantidad;

      return {
        producto_id: item.producto_id,
        cantidad: item.cantidad,
        precio_unitario: producto.precio_venta,
      };
    });

    const impuestos = calcularImpuestos(subtotal);
    const total = subtotal + impuestos;
    const codigo = await generarCodigoOrden();

    return prisma.$transaction(async (tx) => {
      const direccionesExistentes = await tx.cli_direcciones.count({ where: { cliente_id: clienteId } });

      let direccionEnvioId = payload.direccionId;

      if (direccion?.telefono) {
        await tx.seg_usuarios.update({
          where: { id: usuarioId },
          data: { telefono: direccion.telefono },
        });
      }

      if (payload.direccionId) {
        const direccionExistente = await tx.cli_direcciones.findFirst({
          where: { id: payload.direccionId, cliente_id: clienteId },
        });

        if (!direccionExistente) {
          throw new AppError('La dirección seleccionada no existe', 404);
        }

        direccionEnvioId = direccionExistente.id;
      } else if (direccion) {
        const direccionCreada = await tx.cli_direcciones.create({
          data: {
            cliente_id: clienteId,
            nombre_completo: direccion.nombre_completo,
            direccion_linea1: direccion.direccion_linea1,
            direccion_linea2: direccion.direccion_linea2,
            ciudad: direccion.ciudad,
            departamento: direccion.departamento,
            codigo_postal: direccion.codigo_postal,
            telefono: direccion.telefono,
            principal: direccionesExistentes === 0,
          },
        });

        direccionEnvioId = direccionCreada.id;
      }

      if (!direccionEnvioId) {
        throw new AppError('No se pudo determinar la dirección de envío', 400);
      }

      for (const item of items) {
        const stockExistente = await tx.inv_stock_producto.findUnique({
          where: { producto_id: item.producto_id },
        });

        if (!stockExistente) {
          throw new AppError(`No existe stock configurado para el producto ${item.producto_id}`, 400);
        }

        const stockDisponible = stockExistente.stock_fisico - stockExistente.stock_reservado;

        if (item.cantidad > stockDisponible) {
          throw new AppError(`Stock insuficiente para el producto ${item.producto_id}`, 400);
        }

        await tx.inv_stock_producto.update({
          where: { producto_id: item.producto_id },
          data: { stock_reservado: { increment: item.cantidad } },
        });

        await tx.inv_movimientos_inventario.create({
          data: {
            producto_id: item.producto_id,
            tipo: 'reserva',
            cantidad: item.cantidad,
            motivo: `Reserva por orden ${codigo}`,
          },
        });
      }

      const orden = await tx.ord_ordenes.create({
        data: {
          codigo,
          cliente_id: clienteId,
          estado_id: 1,
          subtotal,
          impuestos,
          total,
          direccion_envio_id: direccionEnvioId,
          metodo_pago: payload.metodoPago,
          metodo_envio_id: payload.metodoEnvioId,
          items: { createMany: { data: itemsOrden } },
        },
        include: {
          items: true,
          direccion_envio: true,
          pagos: true,
        },
      });

      await crearPagoPendiente(tx, orden.id, total, payload.metodoPago);

      await tx.ord_historial_estados.create({
        data: {
          orden_id: orden.id,
          estado_id: 1,
          comentario: 'Orden creada desde checkout',
        },
      });

      return orden;
    });
  },

  async crearOrden(clienteId: number, carritoId: number, direccionId: number, metodoPago: string, metodoEnvioId?: number) {
    asegurarMetodoPagoTarjeta(metodoPago);

    const itemsCarrito = await prisma.ord_items_carrito.findMany({
      where: { carrito_id: carritoId },
      include: { producto: true },
    });

    if (!itemsCarrito.length) throw new AppError('Carrito vacío', 400);

    let subtotal = 0;
    const itemsOrden = itemsCarrito.map((item) => {
      const precio = Number(item.producto.precio_venta);
      subtotal += precio * item.cantidad;
      return { producto_id: item.producto_id, cantidad: item.cantidad, precio_unitario: item.producto.precio_venta };
    });

    const impuestos = calcularImpuestos(subtotal);
    const total = subtotal + impuestos;
    const codigo = await generarCodigoOrden();

    return prisma.$transaction(async (tx) => {
      for (const item of itemsCarrito) {
        await tx.inv_stock_producto.update({
          where: { producto_id: item.producto_id },
          data: { stock_reservado: { increment: item.cantidad } },
        });
      }
      const orden = await tx.ord_ordenes.create({
        data: {
          codigo,
          cliente_id: clienteId,
          estado_id: 1,
          subtotal,
          impuestos,
          total,
          direccion_envio_id: direccionId,
          metodo_pago: metodoPago,
          metodo_envio_id: metodoEnvioId,
          items: { createMany: { data: itemsOrden } },
        },
        include: {
          items: true,
          pagos: true,
        },
      });

      await crearPagoPendiente(tx, orden.id, total, metodoPago);

      await tx.ord_items_carrito.deleteMany({ where: { carrito_id: carritoId } });
      return orden;
    });
  },

  async listar(filtros: any) {
    const where: any = {};
    if (filtros.cliente_id) where.cliente_id = Number(filtros.cliente_id);
    if (filtros.estado_id) where.estado_id = Number(filtros.estado_id);
    return prisma.ord_ordenes.findMany({
      where,
      include: {
        estado: true,
        cliente: { include: { usuario: true } },
        items: { include: { producto: true } },
        pagos: true,
      },
      orderBy: { fecha_orden: 'desc' },
    });
  },

  async listarMisPedidos(clienteId: number) {
    return prisma.ord_ordenes.findMany({
      where: { cliente_id: clienteId },
      include: {
        estado: true,
        items: {
          include: {
            producto: { select: { nombre: true, sku: true } },
          },
        },
        pagos: {
          orderBy: { created_at: 'desc' },
          take: 1,
        },
      },
      orderBy: { fecha_orden: 'desc' },
    });
  },

  async obtenerMiPedidoDetalle(clienteId: number, ordenId: number) {
    const orden = await prisma.ord_ordenes.findFirst({
      where: {
        id: ordenId,
        cliente_id: clienteId,
      },
      include: {
        estado: true,
        direccion_envio: true,
        metodo_envio: true,
        items: {
          include: {
            producto: {
              select: {
                id: true,
                nombre: true,
                sku: true,
                precio_venta: true,
              },
            },
          },
        },
        pagos: {
          orderBy: { created_at: 'desc' },
          include: {
            transacciones: {
              orderBy: { created_at: 'desc' },
              take: 1,
            },
          },
        },
        historial_estados: {
          include: {
            estado: true,
            usuario: {
              select: {
                nombre: true,
                apellido: true,
                email: true,
              },
            },
          },
          orderBy: { created_at: 'asc' },
        },
      },
    });

    if (!orden) {
      throw new AppError('Pedido no encontrado', 404);
    }

    return orden;
  },

  async obtenerDetalleAdmin(ordenId: number) {
    const orden = await prisma.ord_ordenes.findUnique({
      where: { id: ordenId },
      include: {
        estado: true,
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
        metodo_envio: true,
        items: {
          include: {
            producto: {
              select: {
                id: true,
                nombre: true,
                sku: true,
                precio_venta: true,
              },
            },
          },
        },
        pagos: {
          orderBy: { created_at: 'desc' },
          include: {
            transacciones: {
              orderBy: { created_at: 'desc' },
              take: 1,
            },
          },
        },
        historial_estados: {
          include: {
            estado: true,
            usuario: {
              select: {
                nombre: true,
                apellido: true,
                email: true,
              },
            },
          },
          orderBy: { created_at: 'asc' },
        },
      },
    });

    if (!orden) {
      throw new AppError('Pedido no encontrado', 404);
    }

    return orden;
  },

  async cambiarEstado(ordenId: number, nuevoEstadoId: number, usuarioId: number, comentario?: string) {
    return prisma.$transaction(async (tx) => {
      const ordenActual = await tx.ord_ordenes.findUnique({
        where: { id: ordenId },
        include: { items: true },
      });

      if (!ordenActual) {
        throw new AppError('Pedido no encontrado', 404);
      }

      if (ordenActual.estado_id === nuevoEstadoId) {
        return ordenActual;
      }

      if ([ESTADO_ENTREGADA, ESTADO_CANCELADA].includes(ordenActual.estado_id)) {
        throw new AppError('No se puede cambiar el estado de una orden entregada o cancelada', 400);
      }

      if (nuevoEstadoId === ESTADO_ENTREGADA) {
        for (const item of ordenActual.items) {
          await tx.inv_stock_producto.update({
            where: { producto_id: item.producto_id },
            data: {
              stock_fisico: { decrement: item.cantidad },
              stock_reservado: { decrement: item.cantidad },
            },
          });

          await tx.inv_movimientos_inventario.create({
            data: {
              producto_id: item.producto_id,
              tipo: 'salida',
              cantidad: item.cantidad,
              motivo: `Salida por orden entregada ${ordenActual.codigo}`,
            },
          });
        }
      }

      if (nuevoEstadoId === ESTADO_CANCELADA) {
        for (const item of ordenActual.items) {
          await tx.inv_stock_producto.update({
            where: { producto_id: item.producto_id },
            data: {
              stock_reservado: { decrement: item.cantidad },
            },
          });

          await tx.inv_movimientos_inventario.create({
            data: {
              producto_id: item.producto_id,
              tipo: 'liberacion',
              cantidad: item.cantidad,
              motivo: `Liberación por orden cancelada ${ordenActual.codigo}`,
            },
          });
        }
      }

      const orden = await tx.ord_ordenes.update({
        where: { id: ordenId },
        data: { estado_id: nuevoEstadoId },
      });

      await tx.ord_historial_estados.create({
        data: { orden_id: ordenId, estado_id: nuevoEstadoId, usuario_id: usuarioId, comentario },
      });

      return orden;
    });
  },
};