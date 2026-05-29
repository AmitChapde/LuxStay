import Booking from '../models/Booking.js';

export const mockPayment = async (req, res, next) => {
  try {
    const { bookingId, method = 'card' } = req.body;
    const booking = await Booking.findById(bookingId).populate('room');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (req.user.role === 'admin' && booking.user?.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Admins cannot pay for their own admin-account booking' });
    }

    const isOwner = booking.user?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You cannot pay for this booking' });
    }

    booking.payment.status = 'paid';
    booking.payment.transactionId = `MOCK-${method.toUpperCase()}-${Date.now()}`;
    booking.paymentStatus = 'paid';
    booking.paymentMethod = method;
    booking.status = 'confirmed';
    await booking.save();

    res.json({ booking, message: 'Payment completed through mock gateway' });
  } catch (error) {
    next(error);
  }
};
