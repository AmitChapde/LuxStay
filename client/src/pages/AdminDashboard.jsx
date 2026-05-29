import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import AdminNav from '../components/Admin/AdminNav.jsx';
import styles from './AdminPages.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/admin/dashboard').then(setData).catch((err) => setError(err.message));
  }, []);

  return (
    <main className={styles.page}>
      <AdminNav />
      <h1>Admin Dashboard</h1>
      {error && <p className={styles.error}>{error}</p>}
      {data && (
        <>
          <section className={styles.stats}>
            <Stat label="Bookings" value={data.stats.bookingCount} />
            <Stat label="Confirmed" value={data.stats.confirmedBookings} />
            <Stat label="Customers" value={data.stats.customerCount} />
            <Stat label="Revenue" value={currency.format(data.stats.revenue)} />
          </section>
          <section className={styles.panel}>
            <h2>Recent Bookings</h2>
            <table>
              <thead><tr><th>Reference</th><th>Customer</th><th>Room</th><th>Status</th></tr></thead>
              <tbody>
                {data.recentBookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>{booking.bookingCode}</td>
                    <td>{booking.guest.firstName} {booking.guest.lastName}</td>
                    <td>{booking.room?.name}</td>
                    <td>{booking.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
};

const Stat = ({ label, value }) => (
  <article className={styles.stat}>
    <span>{label}</span>
    <strong>{value}</strong>
  </article>
);

export default AdminDashboard;
