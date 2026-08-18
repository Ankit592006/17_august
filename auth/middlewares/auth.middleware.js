const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

/**
 * Middleware to protect routes that require authentication.
 * Verifies JWT token from the Authorization header and attaches the user model to req.user.
 */
const protect = catchAsync(async (req, res, next) => {
  // 1) Retrieve token from the Authorization header
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError('You are not logged in. Please log in to get access.', 401));
  }

  // 2) Verify the JWT token
  // jwt.verify will throw if token is expired/invalid (automatically caught and parsed by our error middleware)
  const secret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_me_in_production';
  const decoded = jwt.verify(token, secret);

  // 3) Check if the user still exists in the database
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(new AppError('The user belonging to this token no longer exists.', 401));
  }

  // 4) Attach user to the request context
  req.user = currentUser;
  next();
});

module.exports = {
  protect
};
