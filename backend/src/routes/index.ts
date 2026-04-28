import { Router } from 'express';
import authRoutes from './auth.routes';
import productoRoutes from './producto.routes';
import ordenRoutes from './orden.routes';
import dashboardRoutes from './dashboard.routes';
import inventarioRoutes from './inventario.routes';
import clienteRoutes from './cliente.routes';
import reporteRoutes from './reporte.routes';
import pagoRoutes from './pago.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/productos', productoRoutes);
router.use('/ordenes', ordenRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/inventario', inventarioRoutes);
router.use('/clientes', clienteRoutes);
router.use('/reportes', reporteRoutes);
router.use('/pagos', pagoRoutes);

export default router;