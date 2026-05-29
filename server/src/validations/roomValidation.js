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

export const roomQuerySchema = Joi.object({
  checkIn: Joi.date().iso().custom(notPastDate),
  checkOut: Joi.date().iso().greater(Joi.ref('checkIn')),
  nights: Joi.number().integer().min(1).max(30),
  guests: Joi.number().integer().min(1).max(20),
  rooms: Joi.number().integer().min(1).max(5)
});
