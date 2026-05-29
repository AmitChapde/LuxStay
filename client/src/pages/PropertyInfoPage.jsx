import { Globe, Mail, MapPin, Phone, Star } from 'lucide-react';
import styles from './MarketingPages.module.css';

const facts = [
  ['Star Rating', '5 stars'],
  ['Established', '2010'],
  ['Total Rooms', '120'],
  ['Check-in / Check-out', '2:00 PM / 11:00 AM']
];

const PropertyInfoPage = () => (
  <main>
    <section className={styles.pageHero}>
      <h1>LuxStay Business Hotel</h1>
      <p>456 Residency Road, Indiranagar, Bangalore, Karnataka 560038</p>
    </section>
    <section className={styles.section}>
      <div className={styles.infoLayout}>
        <div>
          <div className={styles.factGrid}>
            {facts.map(([label, value]) => (
              <div className={styles.fact} key={label}>
                <p className={styles.factLabel}>{label}</p>
                <p className={styles.factValue}>
                  {label === 'Star Rating' ? <><Star size={16} fill="currentColor" /> {value}</> : value}
                </p>
              </div>
            ))}
          </div>
          <p>LuxStay Business Hotel blends business-grade reliability with a quiet luxury hotel experience in the heart of Bangalore. Guests have quick access to shopping districts, corporate offices, dining, and transit corridors.</p>
          <p>The property offers 120 rooms across standard rooms, deluxe king rooms, premium suites, family rooms, and a presidential villa. Each stay includes attentive concierge service, secure guest access, and practical amenities for short or extended visits.</p>
          <p>LuxStay powers the booking flow with live availability, coupon validation, guest details, mock payment, confirmation references, and booking history.</p>
          <div className={styles.contactList}>
            <span><MapPin size={18} /> 456 Residency Road, Indiranagar, Bangalore</span>
            <span><Phone size={18} /> +91 80 4567 8900</span>
            <span><Mail size={18} /> reservations@luxstay.com</span>
            <span><Globe size={18} /> www.luxstay.com</span>
          </div>
        </div>
        <div>
          <img className={styles.infoImage} src="https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=900" alt="LuxStay Business Hotel exterior" />
        </div>
      </div>
    </section>
  </main>
);

export default PropertyInfoPage;
