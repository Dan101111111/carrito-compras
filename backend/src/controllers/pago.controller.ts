import { NextFunction, Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth.middleware';
import { pagoService } from '../services/pago.service';

export const pagoController = {
  async culqiConfig(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await pagoService.getCulqiConfig();
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async estadoOrden(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await pagoService.obtenerPagoOrden(req.user!.id, Number(req.params.ordenId));
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async cobrarCulqi(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { ordenId, email, token, installments } = req.body;
      const data = await pagoService.procesarCargoCulqi(req.user!.id, {
        ordenId: Number(ordenId),
        email: String(email || ''),
        token: String(token || ''),
        installments: installments !== undefined ? Number(installments) : undefined,
      });
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },

  async cobrarSimulado(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { ordenId, email, cardNumber, cardHolder } = req.body;
      const data = await pagoService.procesarCargoSimulado(req.user!.id, {
        ordenId: Number(ordenId),
        email: String(email || ''),
        cardNumber: String(cardNumber || ''),
        cardHolder: cardHolder ? String(cardHolder) : undefined,
      });
      res.json({ success: true, data });
    } catch (err) { next(err); }
  },
};
