import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

// rol_id: 1=cliente, 2=administrador, 3=gerente_ventas, 4=gerente_inventario, 5=vendedor
export const requireRole = (allowedRolIds: number[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'No autenticado' });
    }
    if (!allowedRolIds.includes(req.user.rol_id)) {
      return res.status(403).json({ success: false, message: 'Permisos insuficientes' });
    }
    next();
  };
};