import prisma from '../config/prisma';

type ListParams = {
  page: number;
  limit: number;
  search?: string;
};

export const clienteService = {
  async list(params: ListParams) {
    const { page, limit, search } = params;
    const skip = (page - 1) * limit;

    const where = {
      ...(search
        ? {
            usuario: {
              is: {
                OR: [
                  { nombre: { contains: search, mode: 'insensitive' as const } },
                  { apellido: { contains: search, mode: 'insensitive' as const } },
                  { email: { contains: search, mode: 'insensitive' as const } },
                  { telefono: { contains: search, mode: 'insensitive' as const } },
                ],
              },
            },
          }
        : {}),
    };

    const [clientes, total, clientesResumen] = await Promise.all([
      prisma.cli_clientes.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: 'desc' },
        include: {
          usuario: {
            select: {
              id: true,
              nombre: true,
              apellido: true,
              email: true,
              telefono: true,
              activo: true,
              created_at: true,
            },
          },
          direcciones: {
            orderBy: [{ principal: 'desc' }, { created_at: 'desc' }],
            take: 1,
            select: {
              ciudad: true,
              departamento: true,
              direccion_linea1: true,
              telefono: true,
              principal: true,
            },
          },
          ordenes: {
            orderBy: { fecha_orden: 'desc' },
            select: {
              id: true,
              total: true,
              fecha_orden: true,
            },
          },
          _count: {
            select: {
              direcciones: true,
              ordenes: true,
            },
          },
        },
      }),
      prisma.cli_clientes.count({ where }),
      prisma.cli_clientes.findMany({
        where,
        include: {
          ordenes: {
            select: {
              total: true,
            },
          },
        },
      }),
    ]);

    const data = clientes.map((cliente) => {
      const totalGastado = cliente.ordenes.reduce((acc, orden) => acc + Number(orden.total), 0);
      const ultimaOrden = cliente.ordenes[0]?.fecha_orden ?? null;
      const direccionPrincipal = cliente.direcciones[0] ?? null;

      return {
        id: cliente.id,
        usuario_id: cliente.usuario_id,
        nombre: [cliente.usuario.nombre, cliente.usuario.apellido].filter(Boolean).join(' ').trim() || 'Sin nombre',
        email: cliente.usuario.email,
        telefono: cliente.usuario.telefono || direccionPrincipal?.telefono || null,
        activo: cliente.usuario.activo,
        fecha_registro: cliente.created_at,
        total_ordenes: cliente._count.ordenes,
        total_direcciones: cliente._count.direcciones,
        total_gastado: totalGastado,
        ultima_orden: ultimaOrden,
        direccion_principal: direccionPrincipal,
      };
    });

    const summary = clientesResumen.reduce(
      (acc, cliente) => {
        const totalGastado = cliente.ordenes.reduce((sum, orden) => sum + Number(orden.total), 0);
        acc.totalClientes += 1;
        if (cliente.ordenes.length > 0) acc.clientesConOrdenes += 1;
        if (cliente.ordenes.length === 0) acc.clientesSinOrdenes += 1;
        acc.ingresosGenerados += totalGastado;
        return acc;
      },
      {
        totalClientes: 0,
        clientesConOrdenes: 0,
        clientesSinOrdenes: 0,
        ingresosGenerados: 0,
      }
    );

    return {
      data,
      total,
      page,
      limit,
      pages: Math.max(1, Math.ceil(total / limit)),
      summary,
    };
  },
};
