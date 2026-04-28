import { Router } from 'express';
import { productoController } from '../controllers/producto.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';

const router = Router();

router.get('/options', productoController.options);
router.get('/', productoController.list);
router.get('/:id', productoController.getById);
router.post('/', verifyAccessToken, requireRole([2, 4]), productoController.create);
router.put('/:id', verifyAccessToken, requireRole([2, 4]), productoController.update);
router.delete('/:id', verifyAccessToken, requireRole([2]), productoController.delete);

export default router;