import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';

type DashboardDateRange = {
  desde?: Date;
  hasta?: Date;
};

function getDefaultDesde() {
  return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
}

function getDateRange(range?: DashboardDateRange) {
  return {
    desde: range?.desde ?? getDefaultDesde(),
    hasta: range?.hasta ?? new Date(),
  };
}

export const dashboardService = {
  async getKPIs() {
    const [
      totalOrdenes,
      ordenesPendientes,
      productosActivos,
    ] = await Promise.all([
      prisma.ord_ordenes.count(),
      prisma.ord_ordenes.count({ where: { estado_id: 1 } }),
      prisma.cat_productos.findMany({
        where: { activo: true },
        select: {
          id: true,
          stock_minimo: true,
          stock: {
            select: {
              stock_fisico: true,
              stock_reservado: true,
            },
          },
        },
      }),
    ]);

    const totalProductos = productosActivos.length;
    const { productosBajoStock, productosSinStock } = productosActivos.reduce(
      (acc, producto) => {
        const stockFisico = producto.stock?.stock_fisico ?? 0;
        const stockReservado = producto.stock?.stock_reservado ?? 0;
        const stockDisponible = stockFisico - stockReservado;

        if (stockDisponible <= 0) {
          acc.productosSinStock += 1;
        } else if (stockDisponible <= producto.stock_minimo) {
          acc.productosBajoStock += 1;
        }

        return acc;
      },
      { productosBajoStock: 0, productosSinStock: 0 }
    );

    const ventasTotalesRaw = await prisma.ord_ordenes.aggregate({
      _sum: { total: true },
      where: { estado_id: { in: [2, 3, 4, 5] } },
    });
    const ventasTotales = Number(ventasTotalesRaw._sum.total || 0);
    const ticketPromedio = totalOrdenes > 0 ? ventasTotales / totalOrdenes : 0;

    return {
      ventasTotales,
      ticketPromedio,
      totalOrdenes,
      ordenesPendientes,
      totalProductos,
      productosBajoStock,
      productosSinStock,
    };
  },

  async getVentasDiarias(range?: DashboardDateRange) {
    const { desde, hasta } = getDateRange(range);

    const result = await prisma.$queryRaw<any[]>`
      SELECT TO_CHAR(DATE(fecha_orden), 'YYYY-MM-DD') as fecha,
             COALESCE(SUM(total), 0)::double precision as total,
             COUNT(*)::int as cantidad
      FROM ord_ordenes
      WHERE fecha_orden >= ${desde} AND fecha_orden <= ${hasta}
      GROUP BY DATE(fecha_orden)
      ORDER BY fecha ASC
    `;
    return result;
  },

  async getVentasPorCategoria(range?: DashboardDateRange) {
    const dateWhere = range?.desde || range?.hasta
      ? Prisma.sql`WHERE o.fecha_orden >= ${range?.desde ?? getDefaultDesde()} AND o.fecha_orden <= ${range?.hasta ?? new Date()}`
      : Prisma.empty;

    const result = await prisma.$queryRaw<any[]>(Prisma.sql`
      SELECT c.nombre as categoria,
             COALESCE(SUM(oi.precio_unitario * oi.cantidad), 0)::double precision as total
      FROM ord_items_orden oi
      JOIN ord_ordenes o ON oi.orden_id = o.id
      JOIN cat_productos p ON oi.producto_id = p.id
      JOIN cat_categorias c ON p.categoria_id = c.id
      ${dateWhere}
      GROUP BY c.nombre
      ORDER BY total DESC
    `);
    return result;
  },

  async getTopProductos(range?: DashboardDateRange) {
    const dateWhere = range?.desde || range?.hasta
      ? Prisma.sql`WHERE o.fecha_orden >= ${range?.desde ?? getDefaultDesde()} AND o.fecha_orden <= ${range?.hasta ?? new Date()}`
      : Prisma.empty;

    const result = await prisma.$queryRaw<any[]>(Prisma.sql`
      SELECT p.nombre, COALESCE(SUM(oi.cantidad), 0)::int as cantidad_vendida
      FROM ord_items_orden oi
      JOIN ord_ordenes o ON oi.orden_id = o.id
      JOIN cat_productos p ON oi.producto_id = p.id
      ${dateWhere}
      GROUP BY p.nombre
      ORDER BY cantidad_vendida DESC
      LIMIT 10
    `);
    return result;
  },

  async getOrdenesEstado(range?: DashboardDateRange) {
    const dateWhere = range?.desde || range?.hasta
      ? Prisma.sql`WHERE o.fecha_orden >= ${range?.desde ?? getDefaultDesde()} AND o.fecha_orden <= ${range?.hasta ?? new Date()}`
      : Prisma.empty;

    const result = await prisma.$queryRaw<any[]>(Prisma.sql`
      SELECT e.nombre, COUNT(*)::int as cantidad
      FROM ord_ordenes o
      JOIN ord_estados_orden e ON o.estado_id = e.id
      ${dateWhere}
      GROUP BY e.nombre
    `);
    return result;
  },
};
