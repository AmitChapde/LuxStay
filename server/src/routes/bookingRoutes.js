import express from 'express';
import { cancelBooking, createBooking, getBookingById, getMyBookings } from '../controllers/bookingController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBookingSchema, objectIdParamSchema } from '../validations/bookingValidation.js';

const router = express.Router();

router.use(protect);
router.post('/', validate(createBookingSchema), createBooking);
router.get('/my', getMyBookings);
router.get('/my-bookings', getMyBookings);
router.get('/:id', validate(objectIdParamSchema, 'params'), getBookingById);
router.patch('/:id/cancel', validate(objectIdParamSchema, 'params'), cancelBooking);
router.delete('/:id/cancel', validate(objectIdParamSchema, 'params'), cancelBooking);

export default router;
