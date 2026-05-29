import Coupon from '../models/Coupon.js';

export const calculateCouponDiscount = (coupon, bookingValue) => {
  if (coupon.discountType === 'fixed') {
    return Math.min(coupon.discountValue, bookingValue);
  }
  return Math.round((bookingValue * coupon.discountValue) / 100);
};

export const validateCouponForBooking = async (code, bookingValue) => {
  if (!code) return { valid: false, discountAmount: 0 };

  const coupon = await Coupon.findOne({ code: code.trim().toUpperCase(), isActive: true });
  const now = new Date();

  if (!coupon) return { valid: false, message: 'Invalid or expired coupon' };
  if (coupon.expiresAt && coupon.expiresAt < now) return { valid: false, message: 'Invalid or expired coupon' };
  if (coupon.usedCount >= coupon.maxUses) return { valid: false, message: 'Coupon usage limit reached' };
  if (bookingValue < coupon.minBookingValue) return { valid: false, message: `Minimum booking value is ${coupon.minBookingValue}` };

  return {
    valid: true,
    code: coupon.code,
    discountAmount: calculateCouponDiscount(coupon, bookingValue),
    discountType: coupon.discountType,
    discountValue: coupon.discountValue
  };
};

export const validateCoupon = async (req, res, next) => {
  try {
    const bookingValue = Number(req.body.bookingValue || 0);
    const result = await validateCouponForBooking(req.body.code, bookingValue);

    if (!result.valid) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    next(error);
  }
};
