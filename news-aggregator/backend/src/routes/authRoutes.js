const express = require('express');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../utils/http');
const { forgotPasswordSchema, loginSchema, registerSchema } = require('../utils/schemas');
const controller = require('../controllers/authController');

const router = express.Router();

router.post('/register', validate(registerSchema), asyncHandler(controller.register));
router.post('/login', validate(loginSchema), asyncHandler(controller.login));
router.get('/me', authenticate, controller.me);
router.post('/forgot-password', validate(forgotPasswordSchema), controller.forgotPassword);

module.exports = router;
