import express from 'express';
import { getRoomById, getRooms } from '../controllers/roomController.js';
import { validate } from '../middleware/validate.js';
import { objectIdParamSchema } from '../validations/bookingValidation.js';
import { roomQuerySchema } from '../validations/roomValidation.js';

const router = express.Router();

router.get('/', validate(roomQuerySchema, 'query'), getRooms);
router.get('/:id', validate(objectIdParamSchema, 'params'), getRoomById);

export default router;
