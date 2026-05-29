import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
// Support a comma-separated list of allowed origins via `CLIENT_URL`.
// If not set, allow all origins (useful for local development).
const clientUrlEnv = process.env.CLIENT_URL || '';
// Normalize allowed origins: split comma list, trim and remove trailing slashes
const allowedOrigins = clientUrlEnv
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const corsOptions = {};
if (allowedOrigins.length === 0 || allowedOrigins.includes('*')) {
  // allow all origins
  corsOptions.origin = true;
} else {
  corsOptions.origin = (origin, callback) => {
    // allow server-to-server or non-browser requests (no origin)
    if (!origin) return callback(null, true);
    const normalizedOrigin = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes(normalizedOrigin)) return callback(null, true);
    return callback(new Error('CORS policy: Origin not allowed'));
  };
}
corsOptions.credentials = true;
app.use(cors(corsOptions));
app.use(express.json({ limit: '20kb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'trinity-suites-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
