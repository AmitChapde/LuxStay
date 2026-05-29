import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['standard', 'deluxe', 'suite', 'villa'], required: true },
    category: { type: String, trim: true },
    description: { type: String, required: true },
    pricePerNight: { type: Number, required: true, min: 0 },
    taxRate: { type: Number, default: 12 },
    maxGuests: { type: Number, required: true, min: 1 },
    totalRooms: { type: Number, required: true, min: 1 },
    inventory: { type: Number, min: 1 },
    amenities: [{ type: String }],
    images: [{ type: String }],
    imageUrl: { type: String },
    size: { type: String, trim: true },
    bedType: { type: String, trim: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

roomSchema.pre('validate', function normalizeRoom(next) {
  if (!this.category && this.type) this.category = this.type;
  if (!this.inventory && this.totalRooms) this.inventory = this.totalRooms;
  if (!this.totalRooms && this.inventory) this.totalRooms = this.inventory;
  if ((!this.images || this.images.length === 0) && this.imageUrl) this.images = [this.imageUrl];
  if (!this.imageUrl && this.images?.length) this.imageUrl = this.images[0];
  next();
});

export default mongoose.model('Room', roomSchema);
