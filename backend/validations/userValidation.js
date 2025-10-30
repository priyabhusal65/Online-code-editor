// validations/userValidation.js
const Joi = require('joi');

const userSchema = Joi.object({
  username: Joi.string()
    .pattern(/^(?!_)(?!.*__)[A-Za-z0-9_]{3,20}(?<!_)$/)
    .required()
    .messages({
      'string.pattern.base':
        'Username must be 3–20 characters, only letters/numbers/underscores, and cannot start or end with an underscore.',
      'string.empty': 'Username is required.'
    }),
  email: Joi.string().email().required().messages({
    'string.email': 'Please enter a valid email address.',
    'string.empty': 'Email is required.'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password must be at least 6 characters long.',
    'string.empty': 'Password is required.'
  })
});

module.exports = userSchema;
