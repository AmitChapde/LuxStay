import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { createBooking } from './bookingController.js';
import { validateCouponForBooking } from './couponController.js';
import { calculateBookingTotals, calculateNights } from '../utils/pricing.js';

const normalizeList = (value) => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean);
  return value;
};

const normalizeRoomPayload = (payload) => ({
  ...payload,
  amenities: normalizeList(payload.amenities),
  images: normalizeList(payload.images),
  ...(payload.totalRooms || payload.inventory
    ? {
        totalRooms: Number(payload.totalRooms || payload.inventory),
        inventory: Number(payload.inventory || payload.totalRooms)
      }
    : {})
});

const isPaidRevenueBooking = (booking) => {
  const isPaid = booking.paymentStatus === 'paid' || booking.payment?.status === 'paid';
  const isRevenueStatus = !['cancelled'].includes(booking.status);
  return isPaid && isRevenueStatus;
};

const getBookingTotal = (booking) => booking.pricing?.total || booking.totals?.grandTotal || 0;

export const getDashboard = async (req, res, next) => {
  try {
    const [bookingCount, customerCount, bookings, recentBookings] = await Promise.all([
      Booking.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Booking.find({}).select('totals pricing status payment paymentStatus checkIn checkOut createdAt'),
      Booking.find({}).populate('room user', 'name email category type').sort({ createdAt: -1 }).limit(10)
    ]);

    const revenue = bookings
      .filter(isPaidRevenueBooking) 
      .reduce((total, booking) => total + getBookingTotal(booking), 0);

    const confirmedBookings = bookings.filter((booking) => booking.status === 'confirmed').length;
    const today = new Date();
    const activeGuests = bookings.filter((booking) => (
      booking.status === 'confirmed' && booking.checkIn <= today && booking.checkOut >= today
    )).length;

    res.json({
      stats: {
        bookingCount,
        totalBookings: bookingCount,
        customerCount,
        totalCustomers: customerCount,
        revenue,
        totalRevenue: revenue,
        confirmedBookings,
        activeGuests
      },
      recentBookings
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({}).populate('room user', 'name email category type').sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

export const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('room user', '-password');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

const recalculateBookingMoney = async (booking, couponCode) => {
  const room = await Room.findById(booking.room);
  if (!room) throw new Error('Room not found');

  booking.nights = calculateNights(booking.checkIn, booking.checkOut);
  const estimatedSubtotal = room.pricePerNight * booking.nights * booking.rooms;
  const couponResult = await validateCouponForBooking(couponCode || booking.promoCode, estimatedSubtotal);
  const money = calculateBookingTotals({
    pricePerNight: room.pricePerNight,
    rooms: booking.rooms,
    nights: booking.nights,
    discount: couponResult.valid ? couponResult.discountAmount : 0,
    taxRate: room.taxRate
  });

  booking.promoCode = couponResult.valid ? couponResult.code : couponCode || booking.promoCode || '';
  booking.coupon = couponResult.valid ? couponResult.code : null;
  booking.totals = {
    subTotal: money.subTotal,
    discount: money.discount,
    taxableAmount: money.taxableAmount,
    taxes: money.taxes,
    grandTotal: money.grandTotal
  };
  booking.pricing = {
    roomRate: money.roomRate,
    subtotal: money.subtotal,
    discount: money.discount,
    taxableAmount: money.taxableAmount,
    taxes: money.taxes,
    taxRate: money.taxRate,
    total: money.total
  };
};

export const createAdminBooking = async (req, res, next) => {
  try {
    req.body.acceptedPolicy = true;
    return createBooking(req, res, next);
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'cancelled', 'checked-in', 'checked-out'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status' });
    }

    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('room user');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

export const updateBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const {
      roomId,
      userId,
      guest,
      checkIn,
      checkOut,
      rooms,
      guests,
      status,
      paymentStatus,
      paymentMethod,
      promoCode,
      couponCode
    } = req.body;

    if (roomId) booking.room = roomId;
    if (userId !== undefined) booking.user = userId || undefined;
    if (guest) booking.guest = { ...booking.guest.toObject(), ...guest };
    if (checkIn) booking.checkIn = checkIn;
    if (checkOut) booking.checkOut = checkOut;
    if (rooms) booking.rooms = Number(rooms);
    if (guests) booking.guests = Number(guests);
    if (status) booking.status = status;
    if (paymentStatus) {
      booking.paymentStatus = paymentStatus;
      booking.payment.status = paymentStatus;
    }
    if (paymentMethod) booking.paymentMethod = paymentMethod;

    if (roomId || checkIn || checkOut || rooms || promoCode !== undefined || couponCode !== undefined) {
      await recalculateBookingMoney(booking, couponCode || promoCode);
    }

    await booking.save();
    await booking.populate('room user', '-password');
    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

export const getCustomers = async (req, res, next) => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
    const bookings = await Booking.find({ user: { $in: customers.map((customer) => customer._id) } });
    const enriched = customers.map((customer) => {
      const customerBookings = bookings.filter((booking) => booking.user?.toString() === customer._id.toString());
      return {
        ...customer.toObject(),
        bookingCount: customerBookings.length,
        totalSpent: customerBookings.filter(isPaidRevenueBooking).reduce((sum, booking) => sum + getBookingTotal(booking), 0)
      };
    });
    res.json({ customers: enriched });
  } catch (error) {
    next(error);
  }
};

export const createCustomer = async (req, res, next) => {
  try {
    const { name, email, password, phone, city, country = 'India' } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(409).json({ message: 'An account already exists for this email' });

    const customer = await User.create({ name, email, password: password || 'Customer@123', phone, city, country, role: 'customer' });
    res.status(201).json({ customer: { ...customer.toObject(), password: undefined } });
  } catch (error) {
    next(error);
  }
};

export const updateCustomer = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates.role;
    if (!updates.password) delete updates.password;
    const customer = await User.findOneAndUpdate({ _id: req.params.id, role: 'customer' }, updates, {
      new: true,
      runValidators: true
    }).select('-password');
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.json({ customer });
  } catch (error) {
    next(error);
  }
};

export const deleteBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json({ message: 'Booking deleted' });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await User.findOneAndDelete({ _id: req.params.id, role: 'customer' });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    await Booking.deleteMany({ user: customer._id });
    res.json({ message: 'Customer and bookings deleted' });
  } catch (error) {
    next(error);
  }
};

export const createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(normalizeRoomPayload(req.body));
    res.status(201).json({ room });
  } catch (error) {
    next(error);
  }
};

export const getAdminRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({}).sort({ createdAt: -1 });
    res.json({ rooms });
  } catch (error) {
    next(error);
  }
};

export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, normalizeRoomPayload(req.body), { new: true, runValidators: true });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ room });
  } catch (error) {
    next(error);
  }
};

export const deleteRoom = async (req, res, next) => {
  try {
    const activeBookings = await Booking.countDocuments({
      room: req.params.id,
      status: { $in: ['pending', 'confirmed', 'checked-in'] }
    });

    if (activeBookings) {
      const room = await Room.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
      if (!room) return res.status(404).json({ message: 'Room not found' });
      return res.json({ message: 'Room has active bookings, so it was deactivated', room });
    }

    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (error) {
    next(error);
  }
};
