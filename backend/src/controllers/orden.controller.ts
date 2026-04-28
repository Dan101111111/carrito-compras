import { Request, Response, NextFunction } from 'express';
import { ordenService } from '../services/orden.service';
import { AuthRequest } from '../middlewares/auth.middleware';

export const ordenController = {
  async metodosEnvio(req: Request, res: Response, next: NextFunction) {
    try {
      const metodos = await ordenService.listarMetodosEnvio();
      res.json({ success: true, data: metodos });
    } catch (err) { next(err); }
  },

  async crear(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { carritoId, direccionId, metodoPago, metodoEnvioId, items, direccion } = req.body;

      const cliente = await import('../config/prisma').then(m =>
        m.default.cli_clientes.findUnique({ where: { usuario_id: req.user!.id } })
      );
      if (!cliente) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });

      const orden = items && (direccion || direccionId)
        ? await ordenService.crearOrdenDesdeCheckout(cliente.id, req.user!.id, {
            items,
            direccion,
            direccionId,
            metodoPago,
            metodoEnvioId,
          })
        : await ordenService.crearOrden(cliente.id, carritoId, direccionId, metodoPago, metodoEnvioId);

      res.status(201).json({ success: true, data: orden });
    } catch (err) { next(err); }
  },

  async listar(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const ordenes = await ordenService.listar(req.query);
      res.json({ success: true, data: ordenes });
    } catch (err) { next(err); }
  },

  async detalleAdmin(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const orden = await ordenService.obtenerDetalleAdmin(Number(req.params.id));
      res.json({ success: true, data: orden });
    } catch (err) { next(err); }
  },

  async misPedidos(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const prismaClient = (await import('../config/prisma')).default;

      const cliente = await prismaClient.cli_clientes.findUnique({ where: { usuario_id: req.user!.id } });
      if (!cliente) return res.json({ success: true, data: [] });
      const ordenes = await ordenService.listarMisPedidos(cliente.id);
      res.json({ success: true, data: ordenes });
    } catch (err) { next(err); }
  },

  async miPedidoDetalle(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const prismaClient = (await import('../config/prisma')).default;
      const cliente = await prismaClient.cli_clientes.findUnique({ where: { usuario_id: req.user!.id } });
      if (!cliente) return res.status(404).json({ success: false, message: 'Cliente no encontrado' });
      const orden = await ordenService.obtenerMiPedidoDetalle(cliente.id, Number(req.params.id));
      res.json({ success: true, data: orden });
    } catch (err) { next(err); }
  },

  async cambiarEstado(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { estado_id, comentario } = req.body;
      const orden = await ordenService.cambiarEstado(Number(req.params.id), estado_id, req.user!.id, comentario);
      res.json({ success: true, data: orden });
    } catch (err) { next(err); }
  },
};