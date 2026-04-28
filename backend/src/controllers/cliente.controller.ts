import { Request, Response, NextFunction } from 'express';
import { clienteService } from '../services/cliente.service';

export const clienteController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { page = 1, limit = 10, search = '' } = req.query;
      const result = await clienteService.list({
        page: Number(page),
        limit: Number(limit),
        search: String(search || ''),
      });
      res.json({ success: true, ...result });
    } catch (err) {
      next(err);
    }
  },
};
