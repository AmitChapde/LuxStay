export const calculateNights = (checkIn, checkOut) => {
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = end.getTime() - start.getTime();
  return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 1);
};

export const calculateBookingTotals = ({
  pricePerNight,
  rooms = 1,
  nights = 1,
  discount = 0,
  taxRate = 12
}) => {
  const roomRate = Number(pricePerNight || 0);
  const roomCount = Number(rooms || 1);
  const nightCount = Number(nights || 1);
  const normalizedDiscount = Math.max(Number(discount || 0), 0);
  const subTotal = roomRate * roomCount * nightCount;
  const appliedDiscount = Math.min(normalizedDiscount, subTotal);
  const taxableAmount = subTotal - appliedDiscount;
  const taxes = Math.round(taxableAmount * (Number(taxRate || 0) / 100));
  const grandTotal = taxableAmount + taxes;

  return {
    roomRate,
    rooms: roomCount,
    nights: nightCount,
    subTotal,
    subtotal: subTotal,
    discount: appliedDiscount,
    taxableAmount,
    taxes,
    taxRate: Number(taxRate || 0),
    grandTotal,
    total: grandTotal
  };
};

export const calculateLegacyBookingTotals = ({ pricePerNight, rooms = 1, nights = 1, promoCode }) => {
  const subTotal = pricePerNight * rooms * nights;
  const discount = promoCode?.toUpperCase() === 'TRINITY10' ? Math.round(subTotal * 0.1) : 0;
  const taxableAmount = subTotal - discount;
  const taxes = Math.round(taxableAmount * 0.12);
  const grandTotal = taxableAmount + taxes;

  return { subTotal, discount, taxes, grandTotal };
};
