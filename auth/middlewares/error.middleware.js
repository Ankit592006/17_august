const AppError = require('../utils/AppError');

/**
 * Handle Mongoose Cast Errors (invalid ID types, etc.)
 */
const handleCastErrorDB = err => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new AppError(message, 400);
};

/**
 * Handle MongoDB Duplicate Key Errors (e.g. duplicate email registration)
 */
const handleDuplicateFieldsDB = err => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  const value = err.keyValue ? err.keyValue[field] : '';
  const message = `A record already exists with the ${field}: '${value}'. Please use another value.`;
  return new AppError(message, 409); // 409 Conflict is ideal for duplicate entries
};

/**
 * Handle Mongoose Validation Errors
 */
const handleValidationErrorDB = err => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Invalid input data. ${errors.join(' ')}`;
  return new AppError(message, 400);
};

/**
 * Handle JWT Signature and Parsing Errors
 */
const handleJWTError = () => 
  new AppError('Invalid authentication token. Please log in again.', 401);

/**
 * Handle JWT Expiration Errors
 */
const handleJWTExpiredError = () => 
  new AppError('Your authentication token has expired. Please log in again.', 401);

/**
 * Send full error details during Development
 */
const sendErrorDev = (err, req, res) => {
  res.status(err.statusCode).json({
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack
  });
};

/**
 * Send clean, safe error messages to clients in Production
 */
const sendErrorProd = (err, req, res) => {
  // Operational, trusted error: leak info to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message
    });
  } else {
    // Programming or unexpected system error: log and send generic response
    console.error('ERROR 💥:', err);
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong on our end. Please try again later.'
    });
  }
};

/**
 * Central Express Error-Handling Middleware
 */
module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, req, res);
  } else {
    let error = { ...err };
    error.message = err.message;
    error.name = err.name;

    // Distinguish Mongoose / MongoDB errors
    if (err.code === 11000) error = handleDuplicateFieldsDB(err);
    if (err.name === 'CastError') error = handleCastErrorDB(err);
    if (err.name === 'ValidationError') error = handleValidationErrorDB(err);
    
    // Distinguish JWT errors
    if (err.name === 'JsonWebTokenError') error = handleJWTError();
    if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

    sendErrorProd(error, req, res);
  }
};
