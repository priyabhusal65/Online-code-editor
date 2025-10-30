const Joi = require('joi');

const updateUserSchema = Joi.object({
  username: Joi.string()
    .pattern(/^(?!_)(?!.*__)[A-Za-z0-9_]{3,20}(?<!_)$/)
    .messages({
      'string.pattern.base':
        'Username must be 3–20 characters, only letters/numbers/underscores, and cannot start or end with an underscore.',
    }),

  email: Joi.string().email().messages({
    'string.email': 'Please enter a valid email address.',
  }),

  password: Joi.string()
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/)
    .messages({
      'string.pattern.base':
        'Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, and one number.',
    }),

  // ✅ add these so toggling works
  isAdmin: Joi.boolean().optional(),
  active: Joi.boolean().optional(),
})
  .min(1) // at least one field required
  .messages({
    'object.min': 'At least one field must be provided for update.',
  });

module.exports = updateUserSchema;
