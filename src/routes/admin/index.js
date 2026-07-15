import express from 'express';
import adminController from '../../controllers/admin.controller.js';
import orderController from '../../controllers/order.controller.js';
import analyticsController from '../../controllers/analytics.controller.js';
import protect from '../../middleware/auth.middleware.js';
import authorize from '../../middleware/role.middleware.js';
import validate from '../../middleware/validate.middleware.js';
import { objectIdParam } from '../../validators/auth.validator.js';
import { body } from 'express-validator';

import upload from "../../middleware/upload.js";

const router = express.Router();

router.use(protect, authorize('admin'));

// Categories
router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.patch('/categories/:id', objectIdParam('id'), validate, adminController.updateCategory);
router.delete('/categories/:id', objectIdParam('id'), validate, adminController.deleteCategory);

// Products
router.get('/products', adminController.listProducts);
router.post('/products',  upload.array("images", 5),adminController.createProduct);
router.patch('/products/:id', objectIdParam('id'), validate, adminController.updateProduct);
router.delete('/products/:id', objectIdParam('id'), validate, adminController.deleteProduct);
router.patch('/products/:id/stock',  validate,
  adminController.updateStock
);

// Promotions
router.get('/promotions', adminController.listPromotions);
router.post('/promotions', adminController.createPromotion);
router.patch('/promotions/:id', objectIdParam('id'), validate, adminController.updatePromotion);
router.delete('/promotions/:id', objectIdParam('id'), validate, adminController.deletePromotion);

// Orders
router.get('/orders', orderController.getAllOrders);
router.patch(
  '/orders/:id/status',  validate,  orderController.updateStatus);

// Users
router.get('/users', analyticsController.listUsers);
router.get('/users/:id', objectIdParam('id'), validate, analyticsController.getUser);
router.patch( '/users/:id/role',  validate,  analyticsController.updateUserRole);

// Analytics
router.get('/analytics/revenue', analyticsController.getRevenue);
router.get('/analytics/products/top-selling', analyticsController.getTopProducts);
router.get('/analytics/orders/by-status', analyticsController.getOrdersByStatus);
router.get('/analytics/categories/top-selling', analyticsController.getTopCategories);
router.get('/analytics/dashboard', analyticsController.getDashboard);

export default router;
