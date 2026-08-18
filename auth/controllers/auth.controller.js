const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');

/**
 * Controller to handle new user registration
 * Returns 201 Created with the user information and signed JWT
 */
const register = catchAsync(async (req, res, next) => {
  const { user, token } = await authService.registerUser(req.body);

  res.status(201).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
});

/**
 * Controller to handle user login
 * Returns 200 OK with the authenticated user info and signed JWT
 */
const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  const { user, token } = await authService.loginUser(email, password);

  res.status(200).json({
    status: 'success',
    token,
    data: {
      user
    }
  });
});

/**
 * Controller to fetch the currently authenticated user's profile
 * Returns 200 OK with the user document (pre-attached by protect middleware)
 */
const getMe = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: req.user
    }
  });
});

module.exports = {
  register,
  login,
  getMe
};
