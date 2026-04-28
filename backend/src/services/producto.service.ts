import prisma from '../config/prisma';
import { AppError } from '../utils/AppError';

function getOrderBy(sort?: string) {
  switch (sort) {
    case 'nombre_asc':
      return { nombre: 'asc' as const };
    case 'nombre_desc':
      return { nombre: 'desc' as const };
    case 'precio_asc':
      return { precio_venta: 'asc' as const };
    case 'precio_desc':
      return { precio_venta: 'desc' as const };
    case 'recientes':
    default:
      return { created_at: 'desc' as const };
  }
}

async function resolveMarcaId(data: { marca_id?: number; marca_nombre?: string | null }) {
  if (typeof data.marca_nombre === 'string') {
    const marcaNombre = data.marca_nombre.trim();

    if (!marcaNombre) {
      return null;
    }

    const marca = await prisma.cat_marcas.upsert({
      where: { nombre: marcaNombre },
      update: { activo: true },
      create: { nombre: marcaNombre, activo: true },
    });

    return marca.id;
  }

  if (typeof data.marca_id === 'number') {
    return data.marca_id;
  }

  return undefined;
}

export const productoService = {
  async getOptions() {
    const [categorias, marcas] = await Promise.all([
      prisma.cat_categorias.findMany({
        where: { activo: true },
        select: { id: true, nombre: true },
        orderBy: { nombre: 'asc' },
      }),
      prisma.cat_marcas.findMany({
        where: { activo: true },
        select: { id: true, nombre: true },
        orderBy: { nombre: 'asc' },
      }),
    ]);

    return { categorias, marcas };
  },

  async list(params: { page: number; limit: number; filters: any }) {
    const { page, limit, filters } = params;
    const skip = (page - 1) * limit;
    const where: any = { activo: true };

    if (filters.categoria_id) where.categoria_id = Number(filters.categoria_id);
    if (filters.marca_id) where.marca_id = Number(filters.marca_id);

    if (filters.min_precio || filters.max_precio) {
      where.precio_venta = {};
      if (filters.min_precio) where.precio_venta.gte = Number(filters.min_precio);
      if (filters.max_precio) where.precio_venta.lte = Number(filters.max_precio);
    }

    if (filters.search) {
      where.OR = [
        { nombre: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const orderBy = getOrderBy(typeof filters.sort === 'string' ? filters.sort : undefined);

    const [data, total] = await Promise.all([
      prisma.cat_productos.findMany({
        where,
        skip,
        take: limit,
        include: {
          categoria: true,
          marca: true,
          imagenes: {
            orderBy: [{ principal: 'desc' }, { orden: 'asc' }],
            take: 1,
          },
          stock: true,
        },
        orderBy,
      }),
      prisma.cat_productos.count({ where }),
    ]);

    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  },

  async getById(id: number) {
    const product = await prisma.cat_productos.findUnique({
      where: { id },
      include: { categoria: true, marca: true, imagenes: true, stock: true, resenas: true },
    });
    if (!product) throw new AppError('Producto no encontrado', 404);
    return product;
  },

  async create(data: any, userId: number) {
    const existing = await prisma.cat_productos.findUnique({ where: { sku: data.sku } });
    if (existing) throw new AppError('SKU ya existe', 409);

    const { stock_inicial, marca_nombre, ...productData } = data;
    const marca_id = await resolveMarcaId(data);

    const product = await prisma.cat_productos.create({
      data: { ...productData, marca_id, created_by: userId },
    });

    await prisma.inv_stock_producto.create({
      data: { producto_id: product.id, stock_fisico: stock_inicial || 0 },
    });

    return product;
  },

  async update(id: number, data: any, userId: number) {
    const product = await prisma.cat_productos.findUnique({ where: { id } });
    if (!product) throw new AppError('Producto no encontrado', 404);

    const { marca_nombre, ...productData } = data;
    const marca_id = await resolveMarcaId(data);

    return prisma.cat_productos.update({ where: { id }, data: { ...productData, ...(marca_id !== undefined ? { marca_id } : {}), updated_by: userId } });
  },

  async delete(id: number) {
    const product = await prisma.cat_productos.findUnique({ where: { id } });
    if (!product) throw new AppError('Producto no encontrado', 404);
    return prisma.cat_productos.update({ where: { id }, data: { activo: false } });
  },
};
