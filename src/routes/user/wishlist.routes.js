import express from 'express';
import wishlistController from '../../controllers/wishlist.controller.js';
import protect from '../../middleware/auth.middleware.js';
import { objectIdParam } from '../../validators/auth.validator.js';
import validate from '../../middleware/validate.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', wishlistController.getWishlist);
router.post('/:productId', objectIdParam('productId'), validate, wishlistController.addToWishlist);
router.delete('/:productId', objectIdParam('productId'), validate, wishlistController.removeFromWishlist);

export default router;
