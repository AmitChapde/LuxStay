import express from 'express';
import { mockPayment } from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { mockPaymentSchema } from '../validations/paymentValidation.js';

const router = express.Router();

router.post('/mock', protect, validate(mockPaymentSchema), mockPayment);

export default router;
