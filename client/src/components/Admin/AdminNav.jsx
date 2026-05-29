import { BedDouble, CalendarCheck, Users, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import styles from './AdminNav.module.css';

const AdminNav = () => (
  <nav className={styles.nav}>
    <NavLink to="/admin"><LayoutDashboard size={17} /> Dashboard</NavLink>
    <NavLink to="/admin/bookings"><CalendarCheck size={17} /> Bookings</NavLink>
    <NavLink to="/admin/rooms"><BedDouble size={17} /> Rooms</NavLink>
    <NavLink to="/admin/customers"><Users size={17} /> Customers</NavLink>
  </nav>
);

export default AdminNav;
