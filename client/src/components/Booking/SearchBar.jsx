import { BedDouble, CalendarDays, Search } from 'lucide-react';
import styles from './SearchBar.module.css';

const SearchBar = ({ search, setSearch, onSubmit }) => {
  const today = new Date().toISOString().slice(0, 10);
  const minCheckOut = search.checkIn || today;
  const updateSearch = (updates) => {
    setSearch((current) => ({ ...current, ...updates }));
  };

  return (
    <form className={styles.searchBar} onSubmit={onSubmit}>
      <label><CalendarDays size={16} /> <input type="date" min={today} value={search.checkIn} onChange={(event) => updateSearch({ checkIn: event.target.value })} /></label>
      <label><CalendarDays size={16} /> <input type="date" min={minCheckOut} value={search.checkOut} onChange={(event) => updateSearch({ checkOut: event.target.value })} /></label>
      <select value={search.guests} onChange={(event) => updateSearch({ guests: event.target.value })}>
        <option value="1">1 guest</option>
        <option value="2">2 guests</option>
        <option value="3">3 guests</option>
        <option value="4">4 guests</option>
        <option value="5">5 guests</option>
      </select>
      <select value={search.rooms || '1'} onChange={(event) => updateSearch({ rooms: event.target.value })}>
        <option value="1">1 room</option>
        <option value="2">2 rooms</option>
        <option value="3">3 rooms</option>
        <option value="4">4 rooms</option>
        <option value="5">5 rooms</option>
      </select>
      <button type="submit"><Search size={18} /> Check Availability</button>
    </form>
  );
};

export default SearchBar;
