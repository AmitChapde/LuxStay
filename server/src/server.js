import dotenv from 'dotenv';
import app from './app.js';
import { connectDB } from './config/db.js';
import Room from './models/Room.js';
import User from './models/User.js';
import { defaultRooms } from './seed/defaultRooms.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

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

const ensureDemoAdmins = async () => {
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
};

const ensureDefaultRooms = async () => {
  await Promise.all(defaultRooms.map((room) => (
    Room.updateOne(
      { name: room.name },
      { $setOnInsert: room },
      { upsert: true }
    )
  )));
};

connectDB()
  .then(ensureDemoAdmins)
  .then(ensureDefaultRooms)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  });
