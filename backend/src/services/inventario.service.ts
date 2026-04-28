import prisma from '../config/prisma';
import { AppError } from '../utils/AppError';

type ListParams = {
  page: number;
  limit: number;
  search?: string;
  estado?: 'todos' | 'sin_stock' | 'stock_bajo' | 'stock_ok';
};

type AjustePayload = {
  cantidad: number;
  motivo?: string;
};

function getEstadoStock(stockDisponible: number, stockMinimo: number) {
  if (stockDisponible <= 0) return 'sin_stock';
  if (stockDisponible <= stockMinimo) return 'stock_bajo';
  return 'stock_ok';
}

function generarCodigoAjuste() {
  return `AJU-${Date.now()}`;
}

export const inventarioService = {
  async list(params: ListParams) {
    const { page, limit, search, estado = 'todos' } = params;
    const where = {
      activo: true,
      ...(search
        ? {
            OR: [
              { nombre: { contains: search, mode: 'insensitive' as const } },
              { sku: { contains: search, mode: 'insensitive' as const } },
              { categoria: { is: { nombre: { contains: search, mode: 'insensitive' as const } } } },
              { marca: { is: { nombre: { contains: search, mode: 'insensitive' as const } } } },
            ],
          }
        : {}),
    };

    const productos = await prisma.cat_productos.findMany({
      where,
      include: {
        categoria: true,
        marca: true,
        stock: true,
        imagenes: {
          orderBy: [{ principal: 'desc' }, { orden: 'asc' }],
          take: 1,
        },
      },
      orderBy: { created_at: 'desc' },
    });

    const mapped = productos.map((producto) => {
      const stockFisico = producto.stock?.stock_fisico ?? 0;
      const stockReservado = producto.stock?.stock_reservado ?? 0;
      const stockDisponible = stockFisico - stockReservado;

      return {
        ...producto,
        stock_fisico: stockFisico,
        stock_reservado: stockReservado,
        stock_disponible: stockDisponible,
        estado_stock: getEstadoStock(stockDisponible, producto.stock_minimo),
      };
    });

    const filtered = estado === 'todos'
      ? mapped
      : mapped.filter((producto) => producto.estado_stock === estado);

    const summary = filtered.reduce(
      (acc, producto) => {
        const stockFisico = producto.stock_fisico;
        const stockReservado = producto.stock_reservado;
        const stockDisponible = producto.stock_disponible;

        acc.totalProductos += 1;
        acc.unidadesFisicas += stockFisico;
        acc.unidadesReservadas += stockReservado;
        acc.unidadesDisponibles += stockDisponible;

        if (stockDisponible <= 0) acc.sinStock += 1;
        if (stockDisponible > 0 && stockDisponible <= producto.stock_minimo) acc.stockBajo += 1;

        return acc;
      },
      {
        totalProductos: 0,
        unidadesFisicas: 0,
        unidadesReservadas: 0,
        unidadesDisponibles: 0,
        stockBajo: 0,
        sinStock: 0,
      }
    );

    const total = filtered.length;
    const skip = (page - 1) * limit;
    const paginated = filtered.slice(skip, skip + limit);

    return {
      data: paginated,
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
      summary,
    };
  },

  async listMovimientos(limit = 8) {
    const movimientos = await prisma.inv_movimientos_inventario.findMany({
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        producto: {
          select: {
            id: true,
            sku: true,
            nombre: true,
          },
        },
        usuario: {
          select: {
            nombre: true,
            apellido: true,
          },
        },
      },
    });

    return movimientos.map((movimiento) => ({
      id: movimiento.id,
      tipo: movimiento.tipo,
      cantidad: movimiento.cantidad,
      motivo: movimiento.motivo,
      created_at: movimiento.created_at,
      producto: movimiento.producto,
      usuario: movimiento.usuario
        ? [movimiento.usuario.nombre, movimiento.usuario.apellido].filter(Boolean).join(' ') || 'Sistema'
        : 'Sistema',
    }));
  },

  async ajustarStock(productoId: number, payload: AjustePayload, usuarioId: number) {
    if (!Number.isInteger(productoId) || productoId <= 0) {
      throw new AppError('Producto inválido', 400);
    }

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
      throw new AppError('Usuario inválido para registrar el ajuste', 401);
    }

    const cantidad = Number(payload.cantidad);
    if (!Number.isFinite(cantidad) || cantidad === 0) {
      throw new AppError('La cantidad del ajuste debe ser diferente de 0', 400);
    }

    const producto = await prisma.cat_productos.findUnique({
      where: { id: productoId },
      include: { stock: true },
    });

    if (!producto || !producto.activo) {
      throw new AppError('Producto no encontrado', 404);
    }

    const stockActual = producto.stock?.stock_fisico ?? 0;
    const nuevoStock = stockActual + cantidad;

    if (nuevoStock < 0) {
      throw new AppError('El ajuste deja el stock en negativo', 400);
    }

    const motivo = payload.motivo?.trim() || 'Ajuste manual de inventario';
    const tipoMovimiento = cantidad > 0 ? 'entrada' : 'salida';
    const tipoAjuste = cantidad > 0 ? 'positivo' : 'negativo';

    return prisma.$transaction(async (tx) => {
      const stockExistente = await tx.inv_stock_producto.findUnique({
        where: { producto_id: productoId },
      });

      const stock = stockExistente
        ? await tx.inv_stock_producto.update({
            where: { producto_id: productoId },
            data: { stock_fisico: nuevoStock },
          })
        : await tx.inv_stock_producto.create({
            data: {
              producto_id: productoId,
              stock_fisico: nuevoStock,
              stock_reservado: 0,
            },
          });

      await tx.inv_ajustes.create({
        data: {
          codigo: generarCodigoAjuste(),
          motivo,
          usuario_id: usuarioId,
          detalles: {
            create: {
              producto_id: productoId,
              cantidad: Math.abs(cantidad),
              tipo_ajuste: tipoAjuste,
            },
          },
        },
      });

      await tx.inv_movimientos_inventario.create({
        data: {
          producto_id: productoId,
          tipo: tipoMovimiento,
          cantidad: Math.abs(cantidad),
          motivo,
          usuario_id: usuarioId,
        },
      });

      return {
        producto_id: productoId,
        stock_fisico: stock.stock_fisico,
        stock_reservado: stock.stock_reservado,
        stock_disponible: stock.stock_fisico - stock.stock_reservado,
      };
    });
  },
};
