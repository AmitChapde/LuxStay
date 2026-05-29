import { CreditCard, ShieldCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import styles from './AuthPages.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const PaymentGatewayPage = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = params.get('bookingId');
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState('card');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!bookingId) {
      setError('Booking reference is missing');
      return;
    }

    apiRequest(`/bookings/${bookingId}`)
      .then((data) => setBooking(data.booking))
      .catch((err) => setError(err.message));
  }, [bookingId]);

  const total = useMemo(() => booking?.pricing?.total || booking?.totals?.grandTotal || 0, [booking]);

  const completePayment = async (event) => {
    event.preventDefault();
    if (!bookingId) return;

    setSubmitting(true);
    setError('');

    try {
      await apiRequest('/payments/mock', {
        method: 'POST',
        body: { bookingId, method }
      });
      navigate(`/booking/confirmation?id=${bookingId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={completePayment}>
        <h1>Payment Gateway</h1>
        {error && <p className={styles.error}>{error}</p>}
        {booking ? (
          <>
            <p>Booking <strong>{booking.bookingRef || booking.bookingCode}</strong></p>
            <p>Amount payable <strong>{currency.format(total)}</strong></p>
            <label>
              Payment method
              <select value={method} onChange={(event) => setMethod(event.target.value)}>
                <option value="card">Credit/Debit Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
              </select>
            </label>
            <button disabled={submitting || booking.status === 'confirmed'}>
              {submitting ? 'Completing payment...' : (
                <>
                  <CreditCard size={17} /> Pay Securely
                </>
              )}
            </button>
            <small><ShieldCheck size={14} /> Mock gateway for demo checkout</small>
          </>
        ) : (
          <p>Loading payment details...</p>
        )}
        <Link to="/booking">Back to Booking</Link>
      </form>
    </main>
  );
};

export default PaymentGatewayPage;
