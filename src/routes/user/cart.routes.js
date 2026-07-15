import express from 'express';
import cartController from '../../controllers/cart.controller.js';
import protect from '../../middleware/auth.middleware.js';
import authorize from '../../middleware/role.middleware.js';
import { objectIdParam } from '../../validators/auth.validator.js';
import validate from '../../middleware/validate.middleware.js';
import { body } from 'express-validator';

const router = express.Router();

router.use(protect, authorize('customer', 'admin'));

router.get('/', cartController.getCart);
router.post( '/items',  validate,  cartController.addItem);
router.patch(
  '/items/:productId',  validate,  cartController.updateItem);
router.delete(
  '/items/:productId',
  validate,
  cartController.removeItem
);

export default router;
