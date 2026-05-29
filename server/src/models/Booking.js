import mongoose from "mongoose";

const guestSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phoneCode: { type: String, default: "+91" },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    specialReqs: { type: String, trim: true, maxlength: 500 },
    idType: { type: String, trim: true },
    idNumber: { type: String, trim: true },
    eta: { type: String, trim: true },
  },
  { _id: false },
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true },
    bookingRef: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    guest: { type: guestSchema, required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    nights: { type: Number, required: true },
    rooms: { type: Number, default: 1 },
    guests: { type: Number, default: 1 },
    promoCode: { type: String, trim: true },
    coupon: { type: String, trim: true, default: null },
    totals: {
      subTotal: { type: Number, required: true },
      discount: { type: Number, default: 0 },
      taxableAmount: { type: Number },
      taxes: { type: Number, required: true },
      grandTotal: { type: Number, required: true },
    },
    pricing: {
      roomRate: { type: Number },
      subtotal: { type: Number },
      discount: { type: Number, default: 0 },
      taxableAmount: { type: Number },
      taxes: { type: Number },
      taxRate: { type: Number },
      total: { type: Number },
    },
    paymentMethod: { type: String, default: 'card' },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'refunded'],
      default: 'pending',
    },
    payment: {
      provider: {
        type: String,
        default: "Mock RazorPay OAuth Payment Gateway",
      },
      transactionId: { type: String },
      status: {
        type: String,
        enum: ["pending", "paid", "failed", "refunded"],
        default: "pending",
      },
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "checked-in", "checked-out"],
      default: "pending",
    },
    acceptedPolicy: { type: Boolean, required: true },
  },
  { timestamps: true },
);

bookingSchema.pre('validate', function normalizeBooking(next) {
  if (!this.bookingRef && this.bookingCode) this.bookingRef = this.bookingCode;
  if (!this.bookingCode && this.bookingRef) this.bookingCode = this.bookingRef;
  if (!this.coupon && this.promoCode) this.coupon = this.promoCode;
  if (!this.promoCode && this.coupon) this.promoCode = this.coupon;
  if (this.totals && !this.pricing?.total) {
    this.pricing = {
      roomRate: this.pricing?.roomRate,
      subtotal: this.totals.subTotal,
      discount: this.totals.discount,
      taxes: this.totals.taxes,
      total: this.totals.grandTotal,
    };
  }
  if (this.paymentStatus && this.payment) this.payment.status = this.paymentStatus;
  next();
});

export default mongoose.model("Booking", bookingSchema);
