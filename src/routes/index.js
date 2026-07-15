import express from 'express';
import authRoutes from './user/auth.routes.js';
import addressRoutes from './user/address.routes.js';
import catalogRoutes from './user/catalog.routes.js';
import cartRoutes from './user/cart.routes.js';
import wishlistRoutes from './user/wishlist.routes.js';
import orderRoutes from './user/order.routes.js';
import paymentRoutes from './user/payment.routes.js';
import adminRoutes from './admin/index.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users/addresses', addressRoutes);
router.use('/', catalogRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);

export default router;
