import { Router } from 'express';
import { inventarioController } from '../controllers/inventario.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';

const router = Router();

router.get('/', verifyAccessToken, requireRole([2, 4]), inventarioController.list);
router.get('/movimientos', verifyAccessToken, requireRole([2, 4]), inventarioController.movimientos);
router.patch('/:productoId/ajuste', verifyAccessToken, requireRole([2, 4]), inventarioController.ajustarStock);

export default router;
