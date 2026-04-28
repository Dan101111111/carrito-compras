import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { config } from '../config';
import { AppError } from '../utils/AppError';

async function resolveAddressContactData(usuarioId: number, data: { nombre_completo?: string; telefono?: string }) {
  const usuario = await prisma.seg_usuarios.findUnique({
    where: { id: usuarioId },
    select: { nombre: true, apellido: true, telefono: true },
  });

  if (!usuario) {
    throw new AppError('Usuario no encontrado', 404);
  }

  const nombrePerfil = `${usuario.nombre ?? ''} ${usuario.apellido ?? ''}`.trim();

  return {
    nombre_completo: data.nombre_completo?.trim() || nombrePerfil || null,
    telefono: data.telefono?.trim() || usuario.telefono?.trim() || null,
  };
}

async function getClienteOrThrow(usuarioId: number) {
  const cliente = await prisma.cli_clientes.findUnique({ where: { usuario_id: usuarioId } });
  if (!cliente) throw new AppError('Cliente no encontrado', 404);
  return cliente;
}

export const authService = {
  async register(data: { email: string; password: string; nombre: string; apellido: string }) {
    const existing = await prisma.seg_usuarios.findUnique({ where: { email: data.email } });
    if (existing) throw new AppError('Email ya registrado', 409);

    const hashed = await bcrypt.hash(data.password, 12);
    const user = await prisma.seg_usuarios.create({
      data: {
        email: data.email,
        password_hash: hashed,
        nombre: data.nombre,
        apellido: data.apellido,
        rol_id: 1,
      },
    });

    await prisma.cli_clientes.create({ data: { usuario_id: user.id } });

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user.id);
    return { user: { id: user.id, email: user.email, nombre: user.nombre }, accessToken, refreshToken };
  },

  async login(email: string, password: string) {
    const user = await prisma.seg_usuarios.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      throw new AppError('Credenciales inválidas', 401);
    }
    if (!user.activo) throw new AppError('Cuenta desactivada', 401);

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user.id);
    return { accessToken, refreshToken, user: { id: user.id, email: user.email, rol_id: user.rol_id, nombre: user.nombre } };
  },

  generateAccessToken(user: any) {
    return jwt.sign(
      { id: user.id, email: user.email, rol_id: user.rol_id },
      config.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );
  },

  async generateRefreshToken(userId: number) {
    const token = jwt.sign({ id: userId }, config.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    await prisma.refresh_token.create({
      data: {
        token,
        usuario_id: userId,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    return token;
  },

  async refreshToken(oldToken: string) {
    const payload = jwt.verify(oldToken, config.JWT_REFRESH_SECRET) as any;
    const stored = await prisma.refresh_token.findFirst({
      where: { token: oldToken, revoked: false },
    });
    if (!stored || stored.expires_at < new Date()) throw new AppError('Refresh token inválido', 401);

    const user = await prisma.seg_usuarios.findUnique({ where: { id: payload.id } });
    if (!user) throw new AppError('Usuario no existe', 401);

    await prisma.refresh_token.update({ where: { id: stored.id }, data: { revoked: true } });

    const newAccessToken = this.generateAccessToken(user);
    const newRefreshToken = await this.generateRefreshToken(user.id);
    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  },

  async logout(refreshToken: string) {
    await prisma.refresh_token.updateMany({ where: { token: refreshToken }, data: { revoked: true } });
  },

  async getUserById(id: number) {
    return prisma.seg_usuarios.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        nombre: true,
        apellido: true,
        telefono: true,
        rol_id: true,
        cliente: {
          select: {
            direcciones: {
              orderBy: [{ principal: 'desc' }, { created_at: 'desc' }],
              take: 1,
              select: {
                nombre_completo: true,
                direccion_linea1: true,
                ciudad: true,
                departamento: true,
                telefono: true,
              },
            },
          },
        },
      },
    });
  },

  async updateProfile(id: number, data: { nombre: string; apellido: string; telefono?: string }) {
    return prisma.seg_usuarios.update({
      where: { id },
      data: {
        nombre: data.nombre,
        apellido: data.apellido,
        telefono: data.telefono?.trim() || null,
      },
      select: { id: true, email: true, nombre: true, apellido: true, telefono: true, rol_id: true },
    });
  },

  async listMyAddresses(usuarioId: number) {
    const cliente = await getClienteOrThrow(usuarioId);
    return prisma.cli_direcciones.findMany({
      where: { cliente_id: cliente.id },
      orderBy: [{ principal: 'desc' }, { created_at: 'desc' }],
    });
  },

  async createMyAddress(usuarioId: number, data: {
    nombre_completo?: string;
    direccion_linea1: string;
    direccion_linea2?: string;
    ciudad: string;
    departamento?: string;
    codigo_postal?: string;
    telefono?: string;
    principal?: boolean;
  }) {
    const cliente = await getClienteOrThrow(usuarioId);
    const contactData = await resolveAddressContactData(usuarioId, data);

    return prisma.$transaction(async (tx) => {
      const totalDirecciones = await tx.cli_direcciones.count({ where: { cliente_id: cliente.id } });
      const principal = data.principal || totalDirecciones === 0;

      if (principal) {
        await tx.cli_direcciones.updateMany({
          where: { cliente_id: cliente.id, principal: true },
          data: { principal: false },
        });
      }

      return tx.cli_direcciones.create({
        data: {
          cliente_id: cliente.id,
          nombre_completo: contactData.nombre_completo,
          direccion_linea1: data.direccion_linea1.trim(),
          direccion_linea2: data.direccion_linea2?.trim() || null,
          ciudad: data.ciudad.trim(),
          departamento: data.departamento?.trim() || null,
          codigo_postal: data.codigo_postal?.trim() || null,
          telefono: contactData.telefono,
          principal,
        },
      });
    });
  },

  async updateMyAddress(usuarioId: number, direccionId: number, data: {
    nombre_completo?: string;
    direccion_linea1: string;
    direccion_linea2?: string;
    ciudad: string;
    departamento?: string;
    codigo_postal?: string;
    telefono?: string;
    principal?: boolean;
  }) {
    const cliente = await getClienteOrThrow(usuarioId);
    const existente = await prisma.cli_direcciones.findFirst({
      where: { id: direccionId, cliente_id: cliente.id },
    });
    const contactData = await resolveAddressContactData(usuarioId, data);

    if (!existente) throw new AppError('Dirección no encontrada', 404);

    return prisma.$transaction(async (tx) => {
      const totalDirecciones = await tx.cli_direcciones.count({ where: { cliente_id: cliente.id } });
      const principal = totalDirecciones === 1 ? true : Boolean(data.principal ?? existente.principal);

      if (principal) {
        await tx.cli_direcciones.updateMany({
          where: { cliente_id: cliente.id, principal: true, id: { not: direccionId } },
          data: { principal: false },
        });
      }

      const direccionActualizada = await tx.cli_direcciones.update({
        where: { id: direccionId },
        data: {
          nombre_completo: contactData.nombre_completo,
          direccion_linea1: data.direccion_linea1.trim(),
          direccion_linea2: data.direccion_linea2?.trim() || null,
          ciudad: data.ciudad.trim(),
          departamento: data.departamento?.trim() || null,
          codigo_postal: data.codigo_postal?.trim() || null,
          telefono: contactData.telefono,
          principal,
        },
      });

      if (!principal && existente.principal && totalDirecciones > 1) {
        const reemplazo = await tx.cli_direcciones.findFirst({
          where: { cliente_id: cliente.id, id: { not: direccionId } },
          orderBy: [{ created_at: 'asc' }],
        });

        if (reemplazo) {
          await tx.cli_direcciones.update({
            where: { id: reemplazo.id },
            data: { principal: true },
          });
        }
      }

      return direccionActualizada;
    });
  },

  async deleteMyAddress(usuarioId: number, direccionId: number) {
    const cliente = await getClienteOrThrow(usuarioId);
    const existente = await prisma.cli_direcciones.findFirst({
      where: { id: direccionId, cliente_id: cliente.id },
    });

    if (!existente) throw new AppError('Dirección no encontrada', 404);

    const ordenesRelacionadas = await prisma.ord_ordenes.count({
      where: { direccion_envio_id: direccionId },
    });

    if (ordenesRelacionadas > 0) {
      throw new AppError('No se puede eliminar una dirección asociada a pedidos anteriores', 400);
    }

    return prisma.$transaction(async (tx) => {
      await tx.cli_direcciones.delete({ where: { id: direccionId } });

      if (existente.principal) {
        const reemplazo = await tx.cli_direcciones.findFirst({
          where: { cliente_id: cliente.id },
          orderBy: [{ created_at: 'asc' }],
        });

        if (reemplazo) {
          await tx.cli_direcciones.update({
            where: { id: reemplazo.id },
            data: { principal: true },
          });
        }
      }

      return { success: true };
    });
  },
};