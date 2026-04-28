import { Request, Response, NextFunction } from 'express';
import { dashboardService } from '../services/dashboard.service';

export const dashboardController = {
  async getKPIs(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getKPIs();
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async getVentasDiarias(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getVentasDiarias();
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async getVentasPorCategoria(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getVentasPorCategoria();
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async getTopProductos(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getTopProductos();
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async getOrdenesEstado(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await dashboardService.getOrdenesEstado();
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },
};