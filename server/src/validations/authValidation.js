import Joi from 'joi';

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(6).max(72).required(),
  phone: Joi.string().trim().pattern(/^[0-9+\-\s]{7,20}$/).allow('', null),
  city: Joi.string().trim().max(80).allow('', null),
  country: Joi.string().trim().max(80).default('India')
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().required()
});
