import Joi from 'joi';

export const bookingStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'checked-in', 'checked-out').required()
});

export const roomAdminSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required(),
  type: Joi.string().valid('standard', 'deluxe', 'suite', 'villa').required(),
  category: Joi.string().trim().max(80).allow('', null),
  description: Joi.string().trim().min(10).max(1000).required(),
  pricePerNight: Joi.number().min(0).required(),
  taxRate: Joi.number().min(0).max(28).default(12),
  maxGuests: Joi.number().integer().min(1).max(20).required(),
  totalRooms: Joi.number().integer().min(1).max(500).default(30),
  inventory: Joi.number().integer().min(1).max(500),
  amenities: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim().max(60)),
    Joi.string().trim().allow('')
  ),
  images: Joi.alternatives().try(
    Joi.array().items(Joi.string().trim().uri()),
    Joi.string().trim().allow('')
  ),
  imageUrl: Joi.string().trim().uri().allow('', null),
  size: Joi.string().trim().max(80).allow('', null),
  bedType: Joi.string().trim().max(80).allow('', null),
  isActive: Joi.boolean().default(true)
});

export const roomAdminUpdateSchema = roomAdminSchema.fork(
  ['name', 'type', 'description', 'pricePerNight', 'maxGuests'],
  (schema) => schema.optional()
);

export const customerAdminSchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required(),
  email: Joi.string().trim().lowercase().email().required(),
  password: Joi.string().min(6).max(72).allow('', null),
  phone: Joi.string().trim().pattern(/^[0-9+\-\s]{7,20}$/).allow('', null),
  city: Joi.string().trim().max(80).allow('', null),
  country: Joi.string().trim().max(80).default('India')
});

export const customerAdminUpdateSchema = customerAdminSchema.fork(
  ['name', 'email'],
  (schema) => schema.optional()
);

export const bookingAdminUpdateSchema = Joi.object({
  roomId: Joi.string().hex().length(24),
  userId: Joi.string().hex().length(24).allow('', null),
  guest: Joi.object({
    firstName: Joi.string().trim().min(2).max(60),
    lastName: Joi.string().trim().min(1).max(60),
    email: Joi.string().trim().lowercase().email(),
    phoneCode: Joi.string().trim().pattern(/^\+\d{1,4}$/),
    phone: Joi.string().trim().pattern(/^[0-9]{7,15}$/),
    city: Joi.string().trim().min(2).max(80),
    country: Joi.string().trim().min(2).max(80)
  }),
  checkIn: Joi.date().iso(),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')),
  rooms: Joi.number().integer().min(1).max(20),
  guests: Joi.number().integer().min(1).max(50),
  status: Joi.string().valid('pending', 'confirmed', 'cancelled', 'checked-in', 'checked-out'),
  paymentStatus: Joi.string().valid('pending', 'paid', 'refunded'),
  paymentMethod: Joi.string().trim().max(40),
  promoCode: Joi.string().trim().max(30).allow('', null),
  couponCode: Joi.string().trim().max(30).allow('', null)
}).min(1);
