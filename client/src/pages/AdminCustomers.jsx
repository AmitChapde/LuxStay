import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client.js';
import AdminNav from '../components/Admin/AdminNav.jsx';
import styles from './AdminPages.module.css';

const blankCustomer = { name: '', email: '', phone: '', city: '', country: 'India', password: '' };

const validateCustomerForm = (form, editingId) => {
  const errors = [];
  if (!form.name.trim()) errors.push('Name is required.');
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.push('Enter a valid email address.');
  if (form.phone && !/^[0-9+\-\s]{7,20}$/.test(form.phone)) errors.push('Enter a valid phone number.');
  if (!editingId && form.password && form.password.length < 6) errors.push('Password must be at least 6 characters.');
  if (editingId && form.password && form.password.length < 6) errors.push('Password must be at least 6 characters.');
  return errors;
};

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(blankCustomer);
  const [editingId, setEditingId] = useState('');
  const [error, setError] = useState('');
  const [formErrors, setFormErrors] = useState([]);

  const loadCustomers = () => apiRequest('/admin/customers').then((data) => setCustomers(data.customers)).catch((err) => setError(err.message));

  useEffect(() => {
    loadCustomers();
  }, []);

  const onChange = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const saveCustomer = async (event) => {
    event.preventDefault();
    setError('');
    const validationErrors = validateCustomerForm(form, editingId);
    setFormErrors(validationErrors);
    if (validationErrors.length) return;

    try {
      await apiRequest(editingId ? `/admin/customers/${editingId}` : '/admin/customers', {
        method: editingId ? 'PATCH' : 'POST',
        body: form
      });
      setForm(blankCustomer);
      setEditingId('');
      setFormErrors([]);
      loadCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const editCustomer = (customer) => {
    setEditingId(customer._id);
    setForm({
      name: customer.name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      city: customer.city || '',
      country: customer.country || 'India',
      password: ''
    });
  };

  const deleteCustomer = async (id) => {
    await apiRequest(`/admin/customers/${id}`, { method: 'DELETE' });
    loadCustomers();
  };

  return (
    <main className={styles.page}>
      <AdminNav />
      <h1>Customer Management</h1>
      {error && <p className={styles.error}>{error}</p>}
      {formErrors.length > 0 && <div className={styles.error}>{formErrors.map((item) => <p key={item}>{item}</p>)}</div>}
      <section className={styles.panel}>
        <h2>{editingId ? 'Update Customer' : 'Add Customer'}</h2>
        <form className={styles.formGrid} onSubmit={saveCustomer}>
          <label>Name<input name="name" value={form.name} onChange={onChange} required /></label>
          <label>Email<input name="email" type="email" value={form.email} onChange={onChange} required /></label>
          <label>Phone<input name="phone" value={form.phone} onChange={onChange} /></label>
          <label>City<input name="city" value={form.city} onChange={onChange} /></label>
          <label>Country<input name="country" value={form.country} onChange={onChange} /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={onChange} placeholder={editingId ? 'Leave blank to keep' : 'Default Customer@123'} /></label>
          <div className={styles.formActions}>
            <button type="submit"><Plus size={16} /> {editingId ? 'Update Customer' : 'Add Customer'}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(''); setForm(blankCustomer); }}>Cancel</button>}
          </div>
        </form>
      </section>
      <section className={styles.panel}>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Bookings</th><th>Total</th><th>Actions</th></tr></thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer._id}>
                <td>{customer.name}</td>
                <td>{customer.email}</td>
                <td>{customer.phone || '-'}</td>
                <td>{customer.city || '-'}</td>
                <td>{customer.bookingCount || 0}</td>
                <td>₹{Number(customer.totalSpent || 0).toLocaleString('en-IN')}</td>
                <td className={styles.actionsCell}>
                  <button type="button" onClick={() => editCustomer(customer)}><Edit3 size={15} /> Edit</button>
                  <button type="button" onClick={() => deleteCustomer(customer._id)}><Trash2 size={15} /> Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
};

export default AdminCustomers;
