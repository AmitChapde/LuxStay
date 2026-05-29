import { CheckCircle2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import styles from './TablePages.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const BookingConfirmation = () => {
  const [params] = useSearchParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = params.get('id');
    if (!id) return;
    apiRequest(`/bookings/${id}`)
      .then((data) => setBooking(data.booking))
      .catch((err) => setError(err.message));
  }, [params]);

  return (
    <main className={styles.page}>
      <div className={styles.emptyState}>
        <CheckCircle2 size={64} />
        <h1>Booking Confirmed!</h1>
        {error && <p className={styles.error}>{error}</p>}
        {booking ? (
          <>
            <p className={styles.mono}>{booking.bookingRef || booking.bookingCode}</p>
            <div className={styles.summaryList}>
              <span>Room <strong>{booking.room?.name}</strong></span>
              <span>Check-in <strong>{new Date(booking.checkIn).toLocaleDateString('en-IN')}</strong></span>
              <span>Check-out <strong>{new Date(booking.checkOut).toLocaleDateString('en-IN')}</strong></span>
              <span>Guests <strong>{booking.guests}</strong></span>
              <span>Rooms <strong>{booking.rooms}</strong></span>
              <span>Total Paid <strong>{currency.format(booking.pricing?.total || booking.totals?.grandTotal || 0)}</strong></span>
            </div>
          </>
        ) : (
          <p>Loading confirmation...</p>
        )}
        <div className={styles.actions}>
          <Link to="/my-bookings">View My Bookings</Link>
          <Link to="/">Back to Home</Link>
        </div>
      </div>
    </main>
  );
};

export default BookingConfirmation;
