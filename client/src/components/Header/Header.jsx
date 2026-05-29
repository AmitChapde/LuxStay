import { BookOpen, CalendarDays, Hotel, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import styles from './Header.module.css';

const Header = () => {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <Link to="/">
          <strong><Hotel size={24} /> LuxStay</strong>
          <span>LuxStay Business Hotel</span>
        </Link>
      </div>
      <button className={styles.menuButton} onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav className={`${styles.nav} ${open ? styles.open : ''}`}>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/rooms">Rooms</NavLink>
        <NavLink to="/gallery">Gallery</NavLink>
        <NavLink to="/facilities">Facilities</NavLink>
        <NavLink to="/property-info"><BookOpen size={16} /> Property Info</NavLink>
        {user?.role === 'admin' && <NavLink to="/admin"><LayoutDashboard size={16} /> Admin</NavLink>}
        {user && <NavLink to="/my-bookings"><CalendarDays size={16} /> My Bookings</NavLink>}
        {user ? (
          <button className={styles.textButton} onClick={logout}><LogOut size={16} /> Logout</button>
        ) : (
          <NavLink to="/login"><UserRound size={16} /> Login</NavLink>
        )}
      </nav>
    </header>
  );
};

export default Header;
