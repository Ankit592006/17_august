const Joi = require('joi');
const AppError = require('../utils/AppError');

/**
 * Joi validation schema for user registration
 */
const registerSchema = Joi.object({
  name: Joi.string().trim().required().messages({
    'any.required': 'Name is required.',
    'string.empty': 'Name cannot be empty.'
  }),
  email: Joi.string().trim().email().required().messages({
    'any.required': 'Email is required.',
    'string.email': 'Please provide a valid email address.',
    'string.empty': 'Email cannot be empty.'
  }),
  password: Joi.string().min(8).required().messages({
    'any.required': 'Password is required.',
    'string.min': 'Password must be at least 8 characters long.',
    'string.empty': 'Password cannot be empty.'
  })
});

/**
 * Joi validation schema for user login
 */
const loginSchema = Joi.object({
  email: Joi.string().trim().email().required().messages({
    'any.required': 'Email is required.',
    'string.email': 'Please provide a valid email address.',
    'string.empty': 'Email cannot be empty.'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required.',
    'string.empty': 'Password cannot be empty.'
  })
});

/**
 * Higher-order middleware function to validate request payloads against Joi schemas
 * 
 * @param {Joi.ObjectSchema} schema - The Joi schema to validate against
 */
const validate = schema => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { 
    abortEarly: false, // Return all errors, not just the first one
    stripUnknown: true  // Strip fields that are not in the schema
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message).join(' ');
    return next(new AppError(errorMessages, 400));
  }

  // Replace req.body with the sanitized and casted value
  req.body = value;
  next();
};

module.exports = {
  validate,
  registerSchema,
  loginSchema
};
