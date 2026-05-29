import Joi from 'joi';

export const mockPaymentSchema = Joi.object({
  bookingId: Joi.string().hex().length(24).required(),
  method: Joi.string().valid('card', 'upi', 'netbanking', 'wallet').default('card')
});
