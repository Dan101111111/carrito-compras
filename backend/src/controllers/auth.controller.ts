import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { entityIdSchema, loginSchema, myAddressSchema, registerSchema, refreshTokenSchema, updateProfileSchema } from '../schemas/auth.schema';
import { AuthRequest } from '../middlewares/auth.middleware';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const validated = registerSchema.parse(req.body);
      const result = await authService.register(validated);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = loginSchema.parse(req.body);
      const result = await authService.login(email, password);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = refreshTokenSchema.parse(req.body);
      const tokens = await authService.refreshToken(refreshToken);
      res.json({ success: true, data: tokens });
    } catch (err) { next(err); }
  },

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      await authService.logout(refreshToken);
      res.json({ success: true, message: 'Logout exitoso' });
    } catch (err) { next(err); }
  },

  async me(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const user = await authService.getUserById(req.user!.id);
      res.json({ success: true, data: user });
    } catch (err) { next(err); }
  },

  async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = updateProfileSchema.parse(req.body);
      const user = await authService.updateProfile(req.user!.id, validated);
      res.json({ success: true, data: user, message: 'Perfil actualizado correctamente' });
    } catch (err) { next(err); }
  },

  async myAddresses(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const direcciones = await authService.listMyAddresses(req.user!.id);
      res.json({ success: true, data: direcciones });
    } catch (err) { next(err); }
  },

  async createMyAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const validated = myAddressSchema.parse(req.body);
      const direccion = await authService.createMyAddress(req.user!.id, validated);
      res.status(201).json({ success: true, data: direccion, message: 'Dirección creada correctamente' });
    } catch (err) { next(err); }
  },

  async updateMyAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const direccionId = entityIdSchema.parse(req.params.id);
      const validated = myAddressSchema.parse(req.body);
      const direccion = await authService.updateMyAddress(req.user!.id, direccionId, validated);
      res.json({ success: true, data: direccion, message: 'Dirección actualizada correctamente' });
    } catch (err) { next(err); }
  },

  async deleteMyAddress(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const direccionId = entityIdSchema.parse(req.params.id);
      await authService.deleteMyAddress(req.user!.id, direccionId);
      res.json({ success: true, message: 'Dirección eliminada correctamente' });
    } catch (err) { next(err); }
  },
};