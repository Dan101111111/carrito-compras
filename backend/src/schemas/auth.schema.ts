import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  nombre: z.string().min(2),
  apellido: z.string().min(2),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const updateProfileSchema = z.object({
  nombre: z.string().min(2),
  apellido: z.string().min(2),
  telefono: z.string().min(7).max(20).optional().or(z.literal('')),
});

export const myAddressSchema = z.object({
  nombre_completo: z.string().min(2).max(160).optional().or(z.literal('')),
  direccion_linea1: z.string().min(5).max(200),
  direccion_linea2: z.string().max(200).optional().or(z.literal('')),
  ciudad: z.string().min(2).max(100),
  departamento: z.string().max(100).optional().or(z.literal('')),
  codigo_postal: z.string().max(20).optional().or(z.literal('')),
  telefono: z.string().min(7).max(20).optional().or(z.literal('')),
  principal: z.boolean().optional(),
});

export const entityIdSchema = z.coerce.number().int().positive();