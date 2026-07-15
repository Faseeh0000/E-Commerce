import express from 'express';
import catalogController from '../../controllers/catalog.controller.js';
import reviewController from '../../controllers/review.controller.js';
import { objectIdParam } from '../../validators/auth.validator.js';
import validate from '../../middleware/validate.middleware.js';
import protect from '../../middleware/auth.middleware.js';
import { body } from 'express-validator';
const router = express.Router();

router.get('/products', catalogController.listProducts);
router.get('/products/:id', objectIdParam('id'), validate, catalogController.getProduct);
router.get('/categories', catalogController.listCategories);

router.get(
  '/products/:productId/reviews',
  objectIdParam('productId'),
  validate,
  reviewController.listReviews
);

router.post(
  '/products/:productId/reviews',
  protect,
  validate,
  reviewController.createReview
);

export default router;
