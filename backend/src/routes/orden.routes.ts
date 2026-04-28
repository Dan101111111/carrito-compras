import { Router } from 'express';
import { ordenController } from '../controllers/orden.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';

const router = Router();

router.get('/metodos-envio', verifyAccessToken, ordenController.metodosEnvio);
router.post('/', verifyAccessToken, ordenController.crear);
router.get('/mis-pedidos', verifyAccessToken, ordenController.misPedidos);
router.get('/mis-pedidos/:id', verifyAccessToken, ordenController.miPedidoDetalle);
router.get('/', verifyAccessToken, requireRole([2, 3, 5]), ordenController.listar);
router.get('/:id', verifyAccessToken, requireRole([2, 3, 5]), ordenController.detalleAdmin);
router.patch('/:id/estado', verifyAccessToken, requireRole([2, 3, 5]), ordenController.cambiarEstado);

export default router;