import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Booking from '../models/Booking.js';
import Coupon from '../models/Coupon.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { defaultRooms } from './defaultRooms.js';

dotenv.config();

const coupons = [
  {
    code: 'SUMMER20',
    discountType: 'percentage',
    discountValue: 20,
    minBookingValue: 5000,
    expiresAt: new Date('2026-08-31')
  },
  {
    code: 'WELCOME10',
    discountType: 'percentage',
    discountValue: 10,
    minBookingValue: 0,
    expiresAt: new Date('2026-12-31')
  },
  {
    code: 'FLAT500',
    discountType: 'fixed',
    discountValue: 500,
    minBookingValue: 3000,
    expiresAt: new Date('2026-06-30')
  },
  {
    code: 'LUXURY15',
    discountType: 'percentage',
    discountValue: 15,
    minBookingValue: 10000,
    expiresAt: new Date('2026-12-31')
  }
];

const seed = async () => {
  await connectDB();
  await Promise.all([Booking.deleteMany({}), Room.deleteMany({}), User.deleteMany({}), Coupon.deleteMany({})]);

  await Room.insertMany(defaultRooms);
  await Coupon.insertMany(coupons);
  await User.create({
    name: 'Admin User',
    email: 'admin@luxstay.com',
    password: 'admin123',
    phone: '9876543210',
    city: 'Bangalore',
    country: 'India',
    role: 'admin'
  });

  console.log('Seed data created');
  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
