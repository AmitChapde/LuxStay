import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

dotenv.config();

const ensureAdminAccount = async ({ email, password, name }) => {
  const admin = await User.findOne({ email }).select('+password');

  if (admin) {
    admin.name = admin.name || name;
    admin.password = password;
    admin.phone = admin.phone || '9876543210';
    admin.city = admin.city || 'Bangalore';
    admin.country = admin.country || 'India';
    admin.role = 'admin';
    await admin.save();
    return;
  }

  await User.create({
    name,
    email,
    password,
    phone: '9876543210',
    city: 'Bangalore',
    country: 'India',
    role: 'admin'
  });
};

const run = async () => {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is required');

  await mongoose.connect(process.env.MONGO_URI);
  await ensureAdminAccount({
    email: process.env.ADMIN_EMAIL || 'admin@luxstay.com',
    password: process.env.ADMIN_PASSWORD || 'admin123',
    name: 'Admin User'
  });
  await ensureAdminAccount({
    email: 'admin@trinitysuites.com',
    password: 'Admin@123',
    name: 'Trinity Suites Admin'
  });
  await mongoose.disconnect();
  console.log('Demo admin accounts are ready');
};

run().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
