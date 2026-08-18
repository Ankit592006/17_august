const express = require('express');
const authController = require('../controllers/auth.controller');
const authValidation = require('../validation/auth.validation');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();

/**
 * Route: POST /register
 * Action: Create a new user profile
 * Validation: registerSchema
 */
router.post(
  '/register',
  authValidation.validate(authValidation.registerSchema),
  authController.register
);

/**
 * Route: POST /login
 * Action: Authenticate credentials and return token
 * Validation: loginSchema
 */
router.post(
  '/login',
  authValidation.validate(authValidation.loginSchema),
  authController.login
);

/**
 * Route: GET /me
 * Action: Return current logged-in user profile
 * Security: Requires valid Bearer JWT token
 */
router.get(
  '/me',
  authMiddleware.protect,
  authController.getMe
);

module.exports = router;
