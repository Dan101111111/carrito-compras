import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { verifyAccessToken } from '../middlewares/auth.middleware';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);
router.get('/me', verifyAccessToken, authController.me);
router.patch('/me', verifyAccessToken, authController.updateProfile);
router.get('/me/direcciones', verifyAccessToken, authController.myAddresses);
router.post('/me/direcciones', verifyAccessToken, authController.createMyAddress);
router.patch('/me/direcciones/:id', verifyAccessToken, authController.updateMyAddress);
router.delete('/me/direcciones/:id', verifyAccessToken, authController.deleteMyAddress);

export default router;