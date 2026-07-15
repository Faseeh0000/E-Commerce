import express from 'express';
import authController from '../../controllers/auth.controller.js';
import protect from '../../middleware/auth.middleware.js';
import validate from '../../middleware/validate.middleware.js';
import { registerValidator, loginValidator } from '../../validators/auth.validator.js';

const router = express.Router();


router.post('/register', registerValidator, validate, authController.register);
router.post('/login', loginValidator, validate, authController.login);
router.get('/me', protect, authController.getMe);
router.patch('/profile', protect, authController.updateProfile);

export default router;
