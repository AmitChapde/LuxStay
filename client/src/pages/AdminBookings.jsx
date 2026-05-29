import { Eye, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client.js';
import AdminNav from '../components/Admin/AdminNav.jsx';
import styles from './AdminPages.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const blankBooking = {
  userId: '',
  roomId: '',
  firstName: '',
  lastName: '',
  email: '',
  phoneCode: '+91',
  phone: '',
  city: 'Bangalore',
  country: 'India',
  checkIn: today,
  checkOut: tomorrow,
  guests: 2,
  rooms: 1,
  promoCode: ''
};

const validateBookingForm = (form, selectedRoom) => {
  const errors = [];
  const availableRooms = Number(selectedRoom?.availableRooms || selectedRoom?.totalRooms || selectedRoom?.inventory || 0);

  if (!form.roomId) errors.push('Select a room.');
  if (!form.firstName.trim()) errors.push('First name is required.');
  if (!form.lastName.trim()) errors.push('Last name is required.');
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.push('Enter a valid email address.');
  if (!/^[0-9]{7,15}$/.test(form.phone)) errors.push('Enter a valid phone number using digits only.');
  if (!form.city.trim()) errors.push('City is required.');
  if (!form.country.trim()) errors.push('Country is required.');
  if (new Date(form.checkIn) < new Date(today)) errors.push('Check-in date cannot be in the past.');
  if (new Date(form.checkOut) <= new Date(form.checkIn)) errors.push('Check-out date must be after check-in date.');
  if (Number(form.guests) < 1) errors.push('Guests must be at least 1.');
  if (Number(form.rooms) < 1) errors.push('Rooms must be at least 1.');
  if (selectedRoom && Number(form.rooms) > availableRooms) errors.push(`Only ${availableRooms} room${availableRooms === 1 ? '' : 's'} available for the selected dates.`);

  return errors;
};

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(blankBooking);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState([]);

  const selectedCustomer = useMemo(
    () => customers.find((customer) => customer._id === form.userId),
    [customers, form.userId]
  );
  const selectedRoom = useMemo(
    () => rooms.find((room) => room._id === form.roomId),
    [rooms, form.roomId]
  );
  const availableRoomCount = Math.max(Number(selectedRoom?.availableRooms || selectedRoom?.totalRooms || selectedRoom?.inventory || 1), 1);
  const roomChoices = Array.from({ length: availableRoomCount }, (_, index) => index + 1);
  const nights = Math.max(Math.ceil((new Date(form.checkOut).getTime() - new Date(form.checkIn).getTime()) / (1000 * 60 * 60 * 24)), 1);
  const estimatedSubTotal = selectedRoom ? selectedRoom.pricePerNight * nights * Number(form.rooms || 1) : 0;
  const estimatedTaxes = Math.round(estimatedSubTotal * ((selectedRoom?.taxRate ?? 12) / 100));
  const estimatedTotal = estimatedSubTotal + estimatedTaxes;

  const loadBookings = () => apiRequest('/admin/bookings').then((data) => setBookings(data.bookings)).catch((err) => setError(err.message));
  const loadAvailableRooms = () => {
    const params = new URLSearchParams({
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      guests: String(form.guests || 1),
      rooms: String(form.rooms || 1)
    }).toString();

    return apiRequest(`/rooms?${params}`)
      .then((data) => {
        const availableRooms = Array.isArray(data.rooms) ? data.rooms : [];
        setRooms(availableRooms);
        setForm((current) => {
          const stillAvailable = availableRooms.find((room) => room._id === current.roomId);
          const maxRooms = stillAvailable?.availableRooms || stillAvailable?.totalRooms || stillAvailable?.inventory || 1;
          return {
            ...current,
            roomId: stillAvailable ? current.roomId : '',
            rooms: Math.min(Number(current.rooms || 1), maxRooms)
          };
        });
        if (!availableRooms.length) setError('No rooms are available for the selected booking criteria.');
      })
      .catch((err) => {
        setRooms([]);
        setForm((current) => ({ ...current, roomId: '', rooms: 1 }));
        setError(err.message);
      });
  };

  useEffect(() => {
    loadBookings();
    apiRequest('/admin/customers').then((data) => setCustomers(data.customers)).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    loadAvailableRooms();
  }, [form.checkIn, form.checkOut, form.guests]);

  useEffect(() => {
    if (!selectedCustomer) return;
    const [firstName = '', ...rest] = selectedCustomer.name.split(' ');
    setForm((current) => ({
      ...current,
      firstName,
      lastName: rest.join(' ') || current.lastName,
      email: selectedCustomer.email || '',
      phone: selectedCustomer.phone || '',
      city: selectedCustomer.city || 'Bangalore',
      country: selectedCustomer.country || 'India'
    }));
  }, [selectedCustomer]);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => {
      const nextValue = name === 'phone' ? value.replace(/\D/g, '').slice(0, 15) : value;
      const next = { ...current, [name]: nextValue };

      if (name === 'roomId') {
        const room = rooms.find((item) => item._id === value);
        const maxRooms = room?.availableRooms || room?.totalRooms || room?.inventory || 1;
        next.rooms = Math.min(Number(current.rooms || 1), maxRooms);
      }

      return next;
    });
  };

  const createBooking = async (event) => {
    event.preventDefault();
    setError('');
    const validationErrors = validateBookingForm(form, selectedRoom);
    setFormErrors(validationErrors);
    if (validationErrors.length) return;

    try {
      await apiRequest('/admin/bookings', {
        method: 'POST',
        body: {
          userId: form.userId || undefined,
          roomId: form.roomId,
          guest: {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phoneCode: form.phoneCode,
            phone: form.phone,
            city: form.city,
            country: form.country
          },
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: Number(form.guests),
          rooms: Number(form.rooms),
          promoCode: form.promoCode,
          couponCode: form.promoCode,
          acceptedPolicy: true
        }
      });
      setForm(blankBooking);
      setFormErrors([]);
      loadBookings();
      loadAvailableRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateBooking = async (booking, updates) => {
    try {
      await apiRequest(`/admin/bookings/${booking._id}`, { method: 'PATCH', body: updates });
      loadBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBooking = async (id) => {
    try {
      await apiRequest(`/admin/bookings/${id}`, { method: 'DELETE' });
      if (details?._id === id) setDetails(null);
      loadBookings();
      loadAvailableRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const viewDetails = async (id) => {
    const data = await apiRequest(`/admin/bookings/${id}`);
    setDetails(data.booking);
  };

  return (
    <main className={styles.page}>
      <AdminNav />
      <h1>Booking Management</h1>
      {error && <p className={styles.error}>{error}</p>}
      {formErrors.length > 0 && <div className={styles.error}>{formErrors.map((item) => <p key={item}>{item}</p>)}</div>}
      <section className={styles.panel}>
        <h2>Create Booking for Guest</h2>
        <form className={styles.formGrid} onSubmit={createBooking}>
          <label>Customer<select name="userId" value={form.userId} onChange={onChange}><option value="">Walk-in / other person</option>{customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.name} - {customer.email}</option>)}</select></label>
          <label>Room<select name="roomId" value={form.roomId} onChange={onChange} required><option value="">Select room</option>{rooms.map((room) => <option key={room._id} value={room._id}>{room.name} - {currency.format(room.pricePerNight)} - {room.availableRooms} available</option>)}</select></label>
          <label>Check-in<input name="checkIn" type="date" min={today} value={form.checkIn} onChange={onChange} required /></label>
          <label>Check-out<input name="checkOut" type="date" min={form.checkIn || today} value={form.checkOut} onChange={onChange} required /></label>
          <label>Guests<input name="guests" type="number" min="1" value={form.guests} onChange={onChange} required /></label>
          <label>Rooms<select name="rooms" value={form.rooms} onChange={onChange} required>{roomChoices.map((count) => <option key={count} value={count}>{count} room{count === 1 ? '' : 's'}</option>)}</select></label>
          <label>First Name<input name="firstName" value={form.firstName} onChange={onChange} required /></label>
          <label>Last Name<input name="lastName" value={form.lastName} onChange={onChange} required /></label>
          <label>Email<input name="email" type="email" value={form.email} onChange={onChange} required /></label>
          <label>Phone<input name="phone" inputMode="numeric" value={form.phone} onChange={onChange} required /></label>
          <label>City<input name="city" value={form.city} onChange={onChange} required /></label>
          <label>Country<input name="country" value={form.country} onChange={onChange} required /></label>
          <label>Coupon<input name="promoCode" value={form.promoCode} onChange={onChange} /></label>
          <div className={styles.priceBox}>
            <span>Room rate <strong>{selectedRoom ? currency.format(selectedRoom.pricePerNight) : '-'}</strong></span>
            <span>Available <strong>{selectedRoom ? selectedRoom.availableRooms : '-'}</strong></span>
            <span>Estimated total <strong>{currency.format(estimatedTotal)}</strong></span>
          </div>
          <div className={styles.formActions}>
            <button type="submit"><Plus size={16} /> Add Booking</button>
          </div>
        </form>
      </section>
      {details && (
        <section className={styles.detailPanel}>
          <div>
            <h2>{details.bookingRef || details.bookingCode}</h2>
            <p>{details.guest?.firstName} {details.guest?.lastName} · {details.guest?.email} · {details.guest?.phoneCode} {details.guest?.phone}</p>
            <p>{details.room?.name} · {new Date(details.checkIn).toLocaleDateString()} to {new Date(details.checkOut).toLocaleDateString()} · {details.rooms} room(s), {details.guests} guest(s)</p>
          </div>
          <strong>{currency.format(details.pricing?.total || details.totals?.grandTotal || 0)}</strong>
        </section>
      )}
      <section className={styles.panel}>
        <h2>Bookings</h2>
        <table>
          <thead><tr><th>Reference</th><th>Guest</th><th>Room</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id}>
                <td>{booking.bookingRef || booking.bookingCode}</td>
                <td>{booking.guest.firstName} {booking.guest.lastName}<br /><small>{booking.guest.email}</small></td>
                <td>{booking.room?.name}</td>
                <td>{currency.format(booking.pricing?.total || booking.totals?.grandTotal || 0)}</td>
                <td>
                  <select value={booking.paymentStatus || booking.payment?.status || 'pending'} onChange={(event) => updateBooking(booking, { paymentStatus: event.target.value })}>
                    <option value="pending">pending</option>
                    <option value="paid">paid</option>
                    <option value="refunded">refunded</option>
                  </select>
                </td>
                <td>
                  <select value={booking.status} onChange={(event) => updateBooking(booking, { status: event.target.value })}>
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="cancelled">cancelled</option>
                    <option value="checked-in">checked-in</option>
                    <option value="checked-out">checked-out</option>
                  </select>
                </td>
                <td className={styles.actionsCell}>
                  <button type="button" onClick={() => viewDetails(booking._id)}><Eye size={15} /> View</button>
                  <button type="button" onClick={() => updateBooking(booking, { status: booking.status, paymentStatus: booking.paymentStatus })}><Save size={15} /> Save</button>
                  <button type="button" onClick={() => deleteBooking(booking._id)}><Trash2 size={15} /> Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminBookings;
