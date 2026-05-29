import express from 'express';
import {
  createRoom,
  createAdminBooking,
  createCustomer,
  deleteBooking,
  deleteCustomer,
  deleteRoom,
  getAllBookings,
  getBooking,
  getAdminRooms,
  getCustomers,
  getDashboard,
  updateBooking,
  updateBookingStatus,
  updateCustomer,
  updateRoom
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  bookingAdminUpdateSchema,
  bookingStatusSchema,
  customerAdminSchema,
  customerAdminUpdateSchema,
  roomAdminSchema,
  roomAdminUpdateSchema
} from '../validations/adminValidation.js';
import { createBookingSchema, objectIdParamSchema } from '../validations/bookingValidation.js';

const router = express.Router();

router.use(protect, requireAdmin);
router.get('/dashboard', getDashboard);
router.get('/bookings', getAllBookings);
router.post('/bookings', validate(createBookingSchema), createAdminBooking);
router.get('/bookings/:id', validate(objectIdParamSchema, 'params'), getBooking);
router.patch('/bookings/:id', validate(objectIdParamSchema, 'params'), validate(bookingAdminUpdateSchema), updateBooking);
router.patch(
  '/bookings/:id/status',
  validate(objectIdParamSchema, 'params'),
  validate(bookingStatusSchema),
  updateBookingStatus
);
router.delete('/bookings/:id', validate(objectIdParamSchema, 'params'), deleteBooking);
router.get('/customers', getCustomers);
router.post('/customers', validate(customerAdminSchema), createCustomer);
router.patch('/customers/:id', validate(objectIdParamSchema, 'params'), validate(customerAdminUpdateSchema), updateCustomer);
router.delete('/customers/:id', validate(objectIdParamSchema, 'params'), deleteCustomer);
router.get('/rooms', getAdminRooms);
router.post('/rooms', validate(roomAdminSchema), createRoom);
router.patch('/rooms/:id', validate(objectIdParamSchema, 'params'), validate(roomAdminUpdateSchema), updateRoom);
router.delete('/rooms/:id', validate(objectIdParamSchema, 'params'), deleteRoom);

export default router;
