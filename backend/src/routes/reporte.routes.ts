import { Router } from 'express';
import { reporteController } from '../controllers/reporte.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';

const router = Router();

router.get('/ventas', verifyAccessToken, requireRole([2, 3]), reporteController.ventas);
router.get('/inventario', verifyAccessToken, requireRole([2, 3, 4]), reporteController.inventario);
router.get('/clientes', verifyAccessToken, requireRole([2, 3]), reporteController.clientes);
router.get('/ordenes/:ordenId', verifyAccessToken, requireRole([2, 3, 5]), reporteController.orden);

export default router;
