import express from 'express';
import orderController from '../../controllers/order.controller.js';
import protect from '../../middleware/auth.middleware.js';
import { objectIdParam } from '../../validators/auth.validator.js';
import validate from '../../middleware/validate.middleware.js';
import { body } from 'express-validator';

const router = express.Router();

router.use(protect);

router.post('/checkout',  validate,  orderController.checkout);
router.get('/', orderController.getMyOrders);
router.get('/:id', objectIdParam('id'), validate, orderController.getOrder);

export default router;
