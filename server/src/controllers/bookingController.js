import Booking from '../models/Booking.js';
import Coupon from '../models/Coupon.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { validateCouponForBooking } from './couponController.js';
import { calculateBookingTotals, calculateNights } from '../utils/pricing.js';

const createBookingCode = () => {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `LUX-${stamp}-${suffix}`;
};

const isRoomAvailable = async ({ roomId, checkIn, checkOut, requestedRooms }) => {
  const room = await Room.findById(roomId);
  if (!room || !room.isActive) return { available: false, room: null };

  const overlappingBookings = await Booking.find({
    room: roomId,
    status: { $in: ['pending', 'confirmed', 'checked-in'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) }
  });

  const bookedRooms = overlappingBookings.reduce((total, booking) => total + booking.rooms, 0);
  return { available: (room.totalRooms || room.inventory) - bookedRooms >= requestedRooms, room };
};

export const createBooking = async (req, res, next) => {
  try {
    const {
      roomId,
      userId,
      guest,
      guestDetails,
      checkIn,
      checkOut,
      nights: requestedNights,
      rooms = 1,
      guests = 1,
      promoCode,
      couponCode,
      acceptedPolicy = true,
      paymentDetails = {}
    } = req.body;
    const resolvedGuest = guest || guestDetails;
    const resolvedCheckOut = checkOut || new Date(new Date(checkIn).getTime() + Number(requestedNights) * 24 * 60 * 60 * 1000).toISOString();

    if (!roomId || !resolvedGuest || !checkIn || !resolvedCheckOut || !acceptedPolicy) {
      return res.status(400).json({ message: 'Room, guest details, stay dates and policy acceptance are required' });
    }

    const requestedRooms = Number(rooms);
    const availability = await isRoomAvailable({ roomId, checkIn, checkOut: resolvedCheckOut, requestedRooms });

    if (!availability.available) {
      return res.status(409).json({ message: 'Selected room is no longer available for these dates' });
    }

    const nights = Number(requestedNights) || calculateNights(checkIn, resolvedCheckOut);
    const estimatedSubtotal = availability.room.pricePerNight * nights * requestedRooms;
    const couponResult = await validateCouponForBooking(couponCode || promoCode, estimatedSubtotal);
    const money = calculateBookingTotals({
      pricePerNight: availability.room.pricePerNight,
      rooms: requestedRooms,
      nights,
      discount: couponResult.valid ? couponResult.discountAmount : 0,
      taxRate: availability.room.taxRate
    });
    const totals = {
      subTotal: money.subTotal,
      discount: money.discount,
      taxableAmount: money.taxableAmount,
      taxes: money.taxes,
      grandTotal: money.grandTotal
    };
    const bookingRef = createBookingCode();
    let bookingUser = req.user?._id;

    if (req.user?.role === 'admin') {
      bookingUser = undefined;

      if (userId) {
        if (userId.toString() === req.user._id.toString()) {
          return res.status(400).json({ message: 'Admins cannot create bookings for their own admin account' });
        }

        const bookingCustomer = await User.findOne({ _id: userId, role: 'customer' }).select('_id');
        if (!bookingCustomer) {
          return res.status(400).json({ message: 'Select a valid customer account for this booking' });
        }

        bookingUser = bookingCustomer._id;
      }
    }

    const booking = await Booking.create({
      bookingCode: bookingRef,
      bookingRef,
      user: bookingUser,
      room: roomId,
      guest: {
        ...resolvedGuest,
        city: resolvedGuest.city || 'Bangalore',
        country: resolvedGuest.country || 'India'
      },
      checkIn,
      checkOut: resolvedCheckOut,
      nights,
      rooms: requestedRooms,
      guests: Number(guests),
      promoCode: couponResult.valid ? couponResult.code : promoCode,
      coupon: couponResult.valid ? couponResult.code : null,
      totals,
      pricing: {
        roomRate: money.roomRate,
        subtotal: money.subtotal,
        discount: money.discount,
        taxableAmount: money.taxableAmount,
        taxes: money.taxes,
        taxRate: money.taxRate,
        total: money.total
      },
      paymentMethod: paymentDetails.method || 'card',
      paymentStatus: 'pending',
      payment: {
        provider: 'Mock payment gateway',
        status: 'pending'
      },
      acceptedPolicy,
      status: 'pending'
    });

    if (couponResult.valid) {
      await Coupon.updateOne({ code: couponResult.code }, { $inc: { usedCount: 1 } });
    }

    await booking.populate('room');
    res.status(201).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id }).populate('room').sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('room user', '-password');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isOwner = booking.user?._id?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You cannot view this booking' });
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.user?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You cannot cancel this booking' });
    }

    booking.status = 'cancelled';
    booking.payment.status = booking.payment.status === 'paid' ? 'refunded' : booking.payment.status;
    booking.paymentStatus = booking.paymentStatus === 'paid' ? 'refunded' : booking.paymentStatus;
    await booking.save();

    res.json({ booking });
  } catch (error) {
    next(error);
  }
};
