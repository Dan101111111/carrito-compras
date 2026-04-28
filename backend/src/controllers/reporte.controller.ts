import { Response, NextFunction } from 'express';
import { reporteService } from '../services/reporte.service';
import { AuthRequest } from '../middlewares/auth.middleware';

function parseLocalDate(value: string, endOfDay = false) {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);

  if (endOfDay) {
    date.setHours(23, 59, 59, 999);
  } else {
    date.setHours(0, 0, 0, 0);
  }

  return date;
}

export const reporteController = {
  async ventas(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { fecha_inicio, fecha_fin } = req.query;
      const desde = fecha_inicio
        ? parseLocalDate(String(fecha_inicio))
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const hasta = fecha_fin
        ? parseLocalDate(String(fecha_fin), true)
        : new Date();

      if (!fecha_inicio) {
        desde.setHours(0, 0, 0, 0);
      }

      if (!fecha_fin) {
        hasta.setHours(23, 59, 59, 999);
      }

      const buffer = await reporteService.reporteVentas(desde, hasta);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="reporte-ventas-${Date.now()}.pdf"`,
        'Content-Length': String(buffer.length),
      });
      res.send(buffer);
    } catch (err) { next(err); }
  },

  async inventario(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const buffer = await reporteService.reporteInventario();
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="reporte-inventario-${Date.now()}.pdf"`,
        'Content-Length': String(buffer.length),
      });
      res.send(buffer);
    } catch (err) { next(err); }
  },

  async clientes(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const buffer = await reporteService.reporteClientes();
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="reporte-clientes-${Date.now()}.pdf"`,
        'Content-Length': String(buffer.length),
      });
      res.send(buffer);
    } catch (err) { next(err); }
  },

  async orden(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const buffer = await reporteService.reporteOrden(Number(req.params.ordenId));
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="orden-${req.params.ordenId}-${Date.now()}.pdf"`,
        'Content-Length': String(buffer.length),
      });
      res.send(buffer);
    } catch (err) { next(err); }
  },
};
