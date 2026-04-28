import { Request, Response, NextFunction } from 'express';
import { productoService } from '../services/producto.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const productoController = {
  async options(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await productoService.getOptions();
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 12, ...filters } = req.query;
      const result = await productoService.list({ page: Number(page), limit: Number(limit), filters });
      res.json({ success: true, ...result });
    } catch (err) { next(err); }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await productoService.getById(Number(req.params.id));
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productoService.create(req.body, req.user!.id);
      res.status(201).json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await productoService.update(Number(req.params.id), req.body, req.user!.id);
      res.json({ success: true, data: result });
    } catch (err) { next(err); }
  },

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      await productoService.delete(Number(req.params.id));
      res.json({ success: true, message: 'Producto eliminado' });
    } catch (err) { next(err); }
  },
};