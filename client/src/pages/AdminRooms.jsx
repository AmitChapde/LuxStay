import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import AdminNav from '../components/Admin/AdminNav.jsx';
import styles from './AdminPages.module.css';

const blankRoom = {
  name: '',
  type: 'standard',
  description: '',
  pricePerNight: 3500,
  taxRate: 12,
  maxGuests: 2,
  totalRooms: 30,
  amenities: 'WiFi, AC, TV',
  imageUrl: '',
  size: '',
  bedType: '',
  isActive: true
};

const validateRoomForm = (form) => {
  const errors = [];
  if (!form.name.trim()) errors.push('Room name is required.');
  if (!form.description.trim() || form.description.trim().length < 10) errors.push('Description must be at least 10 characters.');
  if (Number(form.pricePerNight) <= 0) errors.push('Nightly rate must be greater than 0.');
  if (Number(form.taxRate) < 0 || Number(form.taxRate) > 28) errors.push('Tax must be between 0 and 28%.');
  if (Number(form.maxGuests) < 1) errors.push('Max guests must be at least 1.');
  if (Number(form.totalRooms) < 1) errors.push('Total rooms must be at least 1.');
  if (form.imageUrl && !/^https?:\/\/\S+$/i.test(form.imageUrl)) errors.push('Image URL must start with http:// or https://.');
  return errors;
};

const AdminRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(blankRoom);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState([]);

  const loadRooms = () => apiRequest('/admin/rooms').then((data) => setRooms(data.rooms)).catch((err) => setError(err.message));

  useEffect(() => {
    loadRooms();
  }, []);

  const onChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const saveRoom = async (event) => {
    event.preventDefault();
    setError('');
    const validationErrors = validateRoomForm(form);
    setFormErrors(validationErrors);
    if (validationErrors.length) return;

    const payload = {
      ...form,
      pricePerNight: Number(form.pricePerNight),
      taxRate: Number(form.taxRate),
      maxGuests: Number(form.maxGuests),
      totalRooms: Number(form.totalRooms)
    };

    try {
      await apiRequest(editingId ? `/admin/rooms/${editingId}` : '/admin/rooms', {
        method: editingId ? 'PATCH' : 'POST',
        body: payload
      });
      setForm(blankRoom);
      setEditingId('');
      setFormErrors([]);
      loadRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  const editRoom = (room) => {
    setEditingId(room._id);
    setForm({
      name: room.name || '',
      type: room.type || 'standard',
      description: room.description || '',
      pricePerNight: room.pricePerNight || 0,
      taxRate: room.taxRate ?? 12,
      maxGuests: room.maxGuests || 1,
      totalRooms: room.totalRooms || room.inventory || 30,
      amenities: room.amenities?.join(', ') || '',
      imageUrl: room.imageUrl || room.images?.[0] || '',
      size: room.size || '',
      bedType: room.bedType || '',
      isActive: room.isActive !== false
    });
  };

  const deleteRoom = async (id) => {
    await apiRequest(`/admin/rooms/${id}`, { method: 'DELETE' });
    loadRooms();
  };

  return (
    <main className={styles.page}>
      <AdminNav />
      <h1>Room Management</h1>
      {error && <p className={styles.error}>{error}</p>}
      {formErrors.length > 0 && <div className={styles.error}>{formErrors.map((item) => <p key={item}>{item}</p>)}</div>}
      <section className={styles.panel}>
        <h2>{editingId ? 'Update Room' : 'Add Room'}</h2>
        <form className={styles.formGrid} onSubmit={saveRoom}>
          <label>Name<input name="name" value={form.name} onChange={onChange} required /></label>
          <label>Type<select name="type" value={form.type} onChange={onChange}><option value="standard">standard</option><option value="deluxe">deluxe</option><option value="suite">suite</option><option value="villa">villa</option></select></label>
          <label>Nightly Rate<input name="pricePerNight" type="number" min="0" value={form.pricePerNight} onChange={onChange} required /></label>
          <label>Tax %<input name="taxRate" type="number" min="0" max="28" value={form.taxRate} onChange={onChange} /></label>
          <label>Max Guests<input name="maxGuests" type="number" min="1" value={form.maxGuests} onChange={onChange} required /></label>
          <label>Total Rooms<input name="totalRooms" type="number" min="1" value={form.totalRooms} onChange={onChange} required /></label>
          <label>Size<input name="size" value={form.size} onChange={onChange} /></label>
          <label>Bed Type<input name="bedType" value={form.bedType} onChange={onChange} /></label>
          <label className={styles.full}>Image URL<input name="imageUrl" value={form.imageUrl} onChange={onChange} /></label>
          <label className={styles.full}>Amenities<input name="amenities" value={form.amenities} onChange={onChange} /></label>
          <label className={styles.full}>Description<textarea name="description" value={form.description} onChange={onChange} required /></label>
          <label className={styles.check}><input name="isActive" type="checkbox" checked={form.isActive} onChange={onChange} /> Active</label>
          <div className={styles.formActions}>
            <button type="submit"><Plus size={16} /> {editingId ? 'Update Room' : 'Add Room'}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(''); setForm(blankRoom); }}>Cancel</button>}
          </div>
        </form>
      </section>
      <section className={styles.panel}>
        <h2>Rooms</h2>
        <table>
          <thead><tr><th>Name</th><th>Type</th><th>Rate</th><th>Rooms</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room._id}>
                <td>{room.name}</td>
                <td>{room.type}</td>
                <td>₹{Number(room.pricePerNight).toLocaleString('en-IN')}</td>
                <td>{room.totalRooms || room.inventory}</td>
                <td>{room.isActive ? 'active' : 'inactive'}</td>
                <td className={styles.actionsCell}>
                  <button type="button" onClick={() => editRoom(room)}><Edit3 size={15} /> Edit</button>
                  <button type="button" onClick={() => deleteRoom(room._id)}><Trash2 size={15} /> Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminRooms;
