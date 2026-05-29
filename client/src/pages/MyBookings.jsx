import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import styles from './TablePages.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/bookings/my')
      .then((data) => setBookings(data.bookings))
      .catch((err) => setError(err.message));
  }, []);

  const cancelBooking = async (id) => {
    const data = await apiRequest(`/bookings/${id}/cancel`, { method: 'DELETE' });
    setBookings((current) => current.map((booking) => (booking._id === id ? data.booking : booking)));
  };

  const viewBooking = async (id) => {
    const data = await apiRequest(`/bookings/${id}`);
    setSelectedBooking(data.booking);
  };

  return (
    <main className={styles.page}>
      <h1>My Bookings</h1>
      {error && <p className={styles.error}>{error}</p>}
      {selectedBooking && (
        <section className={styles.emptyState}>
          <h2>{selectedBooking.bookingRef || selectedBooking.bookingCode}</h2>
          <div className={styles.summaryList}>
            <span>Guest <strong>{selectedBooking.guest?.firstName} {selectedBooking.guest?.lastName}</strong></span>
            <span>Email <strong>{selectedBooking.guest?.email}</strong></span>
            <span>Room <strong>{selectedBooking.room?.name}</strong></span>
            <span>Payment <strong>{selectedBooking.paymentStatus || selectedBooking.payment?.status}</strong></span>
            <span>Total <strong>{currency.format(selectedBooking.pricing?.total || selectedBooking.totals?.grandTotal || 0)}</strong></span>
          </div>
        </section>
      )}
      <div className={styles.tableWrap}>
        <table>
          <thead><tr><th>Reference</th><th>Room</th><th>Dates</th><th>Status</th><th>Total</th><th>Action</th></tr></thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td>{booking.bookingRef || booking.bookingCode}</td>
                <td>{booking.room?.name}</td>
                <td>{new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.checkOut).toLocaleDateString()}</td>
                <td><span className={styles.badge}>{booking.status}</span></td>
                <td>{currency.format(booking.pricing?.total || booking.totals?.grandTotal || 0)}</td>
                <td>
                  <button type="button" onClick={() => viewBooking(booking._id)}>View Details</button>
                  {booking.status === 'pending' && <Link to={`/payment?bookingId=${booking._id}`}>Pay Now</Link>}
                  {booking.status === 'confirmed' && <button type="button" onClick={() => cancelBooking(booking._id)}>Cancel Booking</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!bookings.length && !error && (
        <div className={styles.emptyState}>
          <h2>No bookings yet</h2>
          <a href="/rooms">Book a Room</a>
        </div>
      )}
    </main>
  );
};

export default MyBookings;
