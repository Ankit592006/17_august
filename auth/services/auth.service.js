const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const AppError = require('../utils/AppError');

/**
 * Utility to generate a JWT for a user ID
 * 
 * @param {string} id - The database ID of the user
 * @returns {string} Signed JWT token
 */
const signToken = id => {
  const secret = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_me_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign({ id }, secret, { expiresIn });
};

/**
 * Service to register a new user in the database
 * 
 * @param {Object} userData - Object containing name, email, and password
 * @returns {Promise<Object>} Object containing user document (without password) and JWT token
 */
const registerUser = async (userData) => {
  const emailLower = userData.email.toLowerCase();
  
  // Proactively check if email is already taken
  const existingUser = await User.findOne({ email: emailLower });
  if (existingUser) {
    throw new AppError('Email address is already in use.', 409);
  }

  // Create the user
  const newUser = await User.create({
    name: userData.name,
    email: emailLower,
    password: userData.password
  });

  // Ensure password does not appear in the return payload
  newUser.password = undefined;

  const token = signToken(newUser._id);
  return { user: newUser, token };
};

/**
 * Service to authenticate an existing user
 * 
 * @param {string} email - Plaintext email
 * @param {string} password - Plaintext password
 * @returns {Promise<Object>} Object containing user document (without password) and JWT token
 */
const loginUser = async (email, password) => {
  if (!email || !password) {
    throw new AppError('Please provide both email and password.', 400);
  }

  // Find user and explicitly include password field (which is select: false)
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  
  if (!user || !(await user.comparePassword(password, user.password))) {
    throw new AppError('Incorrect email or password.', 401);
  }

  // Strip password from user object
  user.password = undefined;

  const token = signToken(user._id);
  return { user, token };
};

/**
 * Service to fetch user profile details
 * 
 * @param {string} userId - User's database ID
 * @returns {Promise<Object>} The user document
 */
const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('No user found with that ID.', 404);
  }
  return user;
};

module.exports = {
  signToken,
  registerUser,
  loginUser,
  getUserProfile
};
