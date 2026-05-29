import Booking from '../models/Booking.js';
import Room from '../models/Room.js';

const getBookedRoomCount = async (roomId, checkIn, checkOut) => {
  if (!checkIn || !checkOut) return 0;

  const bookings = await Booking.find({
    room: roomId,
    status: { $in: ['pending', 'confirmed', 'checked-in'] },
    checkIn: { $lt: new Date(checkOut) },
    checkOut: { $gt: new Date(checkIn) }
  });

  return bookings.reduce((total, booking) => total + booking.rooms, 0);
};

export const getRooms = async (req, res, next) => {
  try {
    const { checkIn, checkOut, nights, guests = 1, rooms: requestedRooms = 1 } = req.query;
    const query = { isActive: true };
    const computedCheckOut = checkIn && nights
      ? new Date(new Date(checkIn).getTime() + Number(nights) * 24 * 60 * 60 * 1000)
      : checkOut;

    const guestsPerRoom = Math.max(1, Math.ceil(Number(guests) / Math.max(Number(requestedRooms), 1)));
    query.maxGuests = { $gte: guestsPerRoom };

    const rooms = await Room.find(query).sort({ pricePerNight: 1 });
    const availability = await Promise.all(
      rooms.map(async (room) => {
        const booked = await getBookedRoomCount(room._id, checkIn, computedCheckOut);
        const availableRooms = Math.max((room.totalRooms || room.inventory) - booked, 0);
        return {
          ...room.toObject(),
          category: room.category || room.type,
          imageUrl: room.imageUrl || room.images?.[0],
          availableRooms,
          availableCount: availableRooms
        };
      })
    );

    res.json({ rooms: availability.filter((room) => room.availableRooms >= Number(requestedRooms)) });
  } catch (error) {
    next(error);
  }
};

export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room || !room.isActive) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json({ room });
  } catch (error) {
    next(error);
  }
};
