import User from '../models/User.js';
import { signToken } from '../utils/token.js';

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  city: user.city,
  country: user.country,
  role: user.role
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, city, country } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'An account already exists for this email' });
    }

    const user = await User.create({ name, email, password, phone, city, country });
    res.status(201).json({ user: sanitizeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({ user: sanitizeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};
