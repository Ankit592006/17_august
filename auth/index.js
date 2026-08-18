const authRoutes = require('./routes/auth.routes');
const { protect } = require('./middlewares/auth.middleware');
const errorHandler = require('./middlewares/error.middleware');
const AppError = require('./utils/AppError');
const catchAsync = require('./utils/catchAsync');
const User = require('./models/user.model');
const authService = require('./services/auth.service');

/**
 * Main export entry point for the self-contained authentication module.
 * Other modules/apps can consume it by importing from this directory.
 */
module.exports = {
  // Routes to mount
  authRoutes,
  
  // Authentication middleware to protect external routes
  protect,
  
  // Error handling middleware to catch operations and db errors
  errorHandler,
  
  // Error Utilities
  AppError,
  catchAsync,
  
  // Model and Service if direct database query/manipulation is required
  User,
  authService
};
