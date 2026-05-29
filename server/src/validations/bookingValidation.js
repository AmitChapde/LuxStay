import Joi from 'joi';

const todayStart = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

const notPastDate = (value, helpers) => {
  if (new Date(value) < todayStart()) {
    return helpers.message('checkIn cannot be in the past');
  }
  return value;
};

const guestSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(60).required(),
  lastName: Joi.string().trim().min(1).max(60).required(),
  email: Joi.string().trim().lowercase().email().required(),
  phoneCode: Joi.string().trim().pattern(/^\+\d{1,4}$/).default('+91'),
  phone: Joi.string().trim().pattern(/^[0-9]{10,15}$/).required(),
  city: Joi.string().trim().min(2).max(80).default('Bangalore'),
  country: Joi.string().trim().min(2).max(80).required(),
  specialReqs: Joi.string().trim().max(500).allow('', null),
  idType: Joi.string().trim().allow('', null),
  idNumber: Joi.string().trim().allow('', null),
  eta: Joi.string().trim().allow('', null),
  acceptedPolicy: Joi.boolean().strip()
});

export const createBookingSchema = Joi.object({
  roomId: Joi.string().hex().length(24).required(),
  userId: Joi.string().hex().length(24),
  guest: guestSchema,
  guestDetails: guestSchema,
  checkIn: Joi.date().iso().required().custom(notPastDate),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')),
  nights: Joi.number().integer().min(1).max(30),
  rooms: Joi.number().integer().min(1).max(5).default(1),
  guests: Joi.number().integer().min(1).max(20).default(1),
  promoCode: Joi.string().trim().max(30).allow('', null),
  couponCode: Joi.string().trim().max(30).allow('', null),
  paymentDetails: Joi.object().unknown(true).default({}),
  acceptedPolicy: Joi.boolean().valid(true).default(true).messages({
    'any.only': 'acceptedPolicy must be true'
  })
}).or('guest', 'guestDetails').or('checkOut', 'nights');

export const objectIdParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required()
});
