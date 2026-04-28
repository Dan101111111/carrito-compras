import { Router } from 'express';
import { clienteController } from '../controllers/cliente.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';
import { requireRole } from '../middlewares/rbac.middleware';

const router = Router();

router.get('/', verifyAccessToken, requireRole([2, 3]), clienteController.list);

export default router;
