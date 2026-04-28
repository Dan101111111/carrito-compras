import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';

const router = Router();

router.get('/kpis', verifyAccessToken, requireRole([2, 3]), dashboardController.getKPIs);
router.get('/ventas-diarias', verifyAccessToken, requireRole([2, 3]), dashboardController.getVentasDiarias);
router.get('/ventas-categoria', verifyAccessToken, requireRole([2, 3]), dashboardController.getVentasPorCategoria);
router.get('/top-productos', verifyAccessToken, requireRole([2, 3]), dashboardController.getTopProductos);
router.get('/ordenes-estado', verifyAccessToken, requireRole([2, 3]), dashboardController.getOrdenesEstado);

export default router;