import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import styles from './AuthPages.module.css';

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', country: 'India', password: '' });
  const [error, setError] = useState('');

  const onChange = (event) => {
    const value = event.target.name === 'phone' ? event.target.value.replace(/[^\d+\-\s]/g, '') : event.target.value;
    setForm({ ...form, [event.target.name]: value });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (form.phone && !/^[0-9+\-\s]{7,20}$/.test(form.phone)) {
      setError('Enter a valid phone number.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className={styles.page}>
      <form className={styles.card} onSubmit={onSubmit}>
        <h1>Create Account</h1>
        {error && <p className={styles.error}>{error}</p>}
        <label>Name<input name="name" value={form.name} onChange={onChange} required /></label>
        <label>Email<input name="email" type="email" value={form.email} onChange={onChange} required /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={onChange} /></label>
        <label>City<input name="city" value={form.city} onChange={onChange} /></label>
        <label>Password<input name="password" type="password" minLength="6" value={form.password} onChange={onChange} required /></label>
        <button disabled={loading}>{loading ? 'Creating...' : 'Register'}</button>
        <p>Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
};

export default RegisterPage;
