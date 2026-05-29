import { Baby, Car, Coffee, ConciergeBell, Dumbbell, Plane, Shield, ShoppingBag, Sparkles, UtensilsCrossed, Waves, Wifi } from 'lucide-react';
import styles from './MarketingPages.module.css';

const facilities = [
  [Wifi, 'High-Speed WiFi', 'Complimentary 1 Gbps internet'],
  [UtensilsCrossed, 'Fine Dining', 'Award-winning multi-cuisine restaurant'],
  [Waves, 'Swimming Pool', 'Heated outdoor infinity pool'],
  [Dumbbell, 'Fitness Center', 'State-of-the-art 24hr gym'],
  [Sparkles, 'Spa & Wellness', 'Full-service spa with treatments'],
  [Car, 'Valet Parking', 'Complimentary valet for guests'],
  [ConciergeBell, '24/7 Concierge', 'Round-the-clock guest services'],
  [Coffee, 'Business Center', 'Meeting rooms and workstations'],
  [Baby, 'Kids Club', 'Supervised activities for children'],
  [ShoppingBag, 'Boutique Shop', 'Curated luxury retail'],
  [Plane, 'Airport Transfer', 'Scheduled pickup and drop'],
  [Shield, '24hr Security', 'CCTV and trained security staff']
];

const FacilitiesPage = () => (
  <main>
    <section className={styles.pageHero}>
      <h1>Facilities</h1>
      <p>Hotel services built for repeated business travel, family stays, and luxury weekends.</p>
    </section>
    <section className={styles.section}>
      <div className={styles.facilityGrid}>
        {facilities.map(([Icon, title, text]) => (
          <article className={styles.facility} key={title}>
            <span className={styles.icon}><Icon size={24} /></span>
            <h3>{title}</h3>
            <p className={styles.muted}>{text}</p>
          </article>
        ))}
      </div>
    </section>
  </main>
);

export default FacilitiesPage;
