import { Router } from 'express';
import { pagoController } from '../controllers/pago.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';

const router = Router();

router.get('/culqi/config', verifyAccessToken, pagoController.culqiConfig);
router.get('/ordenes/:ordenId', verifyAccessToken, pagoController.estadoOrden);
router.post('/culqi/cobrar', verifyAccessToken, pagoController.cobrarCulqi);
router.post('/simulado/cobrar', verifyAccessToken, pagoController.cobrarSimulado);

export default router;
