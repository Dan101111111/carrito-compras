import { Request, Response, NextFunction } from 'express';
import { inventarioService } from '../services/inventario.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const inventarioController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 10, search = '', estado = 'todos' } = req.query;
      const result = await inventarioService.list({
        page: Number(page),
        limit: Number(limit),
        search: String(search || ''),
        estado: String(estado || 'todos') as 'todos' | 'sin_stock' | 'stock_bajo' | 'stock_ok',
      });
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },

  async movimientos(req: Request, res: Response, next: NextFunction) {
    try {
      const { limit = 8 } = req.query;
      const data = await inventarioService.listMovimientos(Number(limit));
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },

  async ajustarStock(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const result = await inventarioService.ajustarStock(Number(req.params.productoId), req.body, req.user!.id);
      res.json({ success: true, data: result, message: 'Stock ajustado correctamente' });
    } catch (err) {
      next(err);
    }
  },
};
