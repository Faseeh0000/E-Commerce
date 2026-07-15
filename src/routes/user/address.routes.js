import express from 'express';
import addressController from '../../controllers/address.controller.js';
import protect from '../../middleware/auth.middleware.js';
import { objectIdParam } from '../../validators/auth.validator.js';
import validate from '../../middleware/validate.middleware.js';

const router = express.Router();

router.use(protect);

router.get('/', addressController.getAddresses);
router.post('/', addressController.addAddress);
router.patch('/:addressId', objectIdParam('addressId'), validate, addressController.updateAddress);
router.delete('/:addressId', objectIdParam('addressId'), validate, addressController.deleteAddress);

 export default router;
