import { Award, BedDouble, Search, Shield, UtensilsCrossed, Wifi } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client.js';
import SearchBar from '../components/Booking/SearchBar.jsx';
import styles from './MarketingPages.module.css';

const today = new Date().toISOString().slice(0, 10);
const checkout = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

const featuredRooms = [
  { name: 'Deluxe King Room', imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800', pricePerNight: 5500, maxGuests: 3 },
  { name: 'Premium Suite', imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800', pricePerNight: 9000, maxGuests: 4 },
  { name: 'Presidential Villa', imageUrl: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=800', pricePerNight: 22000, maxGuests: 8 }
];

const HomePage = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState({ checkIn: today, checkOut: checkout, guests: '2', rooms: '1' });
  const [rooms, setRooms] = useState(featuredRooms);

  useEffect(() => {
    const params = new URLSearchParams({ checkIn: today, checkOut: checkout, guests: '2', rooms: '1' }).toString();
    apiRequest(`/rooms?${params}`)
      .then((data) => {
        const backendRooms = Array.isArray(data.rooms) ? data.rooms : [];
        if (backendRooms.length) setRooms(backendRooms.slice(0, 3));
      })
      .catch(() => setRooms(featuredRooms));
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/rooms?checkIn=${search.checkIn}&checkOut=${search.checkOut}&guests=${search.guests}&rooms=${search.rooms || 1}`);
  };

  return (
    <main>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroText}>
            <h1>Where Luxury Meets Comfort</h1>
            <p>Experience unparalleled hospitality at LuxStay Business Hotel, welcoming guests from India, the USA, the UK and beyond to central Bangalore.</p>
          </div>
          <div className={styles.heroSearch}>
            <SearchBar search={search} setSearch={setSearch} onSubmit={submitSearch} />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Featured Rooms</h2>
            <p>Selected stays with live inventory, GST-inclusive summaries, and mock checkout.</p>
          </div>
          <Link className={styles.button} to="/rooms"><Search size={18} /> Check Availability</Link>
        </div>
        <div className={styles.grid3}>
          {rooms.map((room) => (
            <article className={styles.card} key={room._id || room.name}>
              <img src={room.imageUrl || room.images?.[0]} alt={room.name} />
              <div className={styles.cardBody}>
                <h3>{room.name}</h3>
                <p className={styles.muted}>Up to {room.maxGuests} guests</p>
                <p><strong>INR {Number(room.pricePerNight).toLocaleString('en-IN')}</strong> / night</p>
                <Link className={styles.button} to="/rooms">Book Now</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.grid4}>
          <Feature icon={<Award />} title="Luxury Experience" text="Curated rooms, attentive service, and calm interiors." />
          <Feature icon={<Wifi />} title="Complimentary WiFi" text="High-speed internet throughout the property." />
          <Feature icon={<UtensilsCrossed />} title="Fine Dining" text="Multi-cuisine dining for business and leisure stays." />
          <Feature icon={<Shield />} title="Secure & Safe Stay" text="24-hour staffed security and guest support." />
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.grid3}>
          {['Impeccable service and a smooth booking flow.', 'The suite was quiet, spacious, and perfectly located.', 'Coupon checkout and confirmation were instant.'].map((quote) => (
            <article className={styles.testimonial} key={quote}>
              <p>{quote}</p>
              <strong>Verified Guest</strong>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.section} ${styles.cta}`}>
        <div className={styles.ctaInner}>
          <div>
            <h2>Ready for an unforgettable stay?</h2>
            <p>Reserve your room at LuxStay Business Hotel.</p>
          </div>
          <Link className={`${styles.button} ${styles.accentButton}`} to="/rooms"><BedDouble size={18} /> Book Now</Link>
        </div>
      </section>
    </main>
  );
};

const Feature = ({ icon, title, text }) => (
  <article className={styles.facility}>
    <span className={styles.icon}>{icon}</span>
    <h3>{title}</h3>
    <p className={styles.muted}>{text}</p>
  </article>
);

export default HomePage;
