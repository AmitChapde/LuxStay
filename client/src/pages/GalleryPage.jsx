import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/client.js';
import styles from './MarketingPages.module.css';

const fallbackImages = [
  ['Rooms', 'https://source.unsplash.com/800x600/?hotel-room&sig=1'],
  ['Common Areas', 'https://source.unsplash.com/800x600/?hotel-lobby&sig=2'],
  ['Pool & Spa', 'https://source.unsplash.com/800x600/?hotel-pool&sig=3'],
  ['Dining', 'https://source.unsplash.com/800x600/?hotel-restaurant&sig=4'],
  ['Pool & Spa', 'https://source.unsplash.com/800x600/?hotel-spa&sig=5'],
  ['Rooms', 'https://source.unsplash.com/800x600/?hotel-suite&sig=6']
];

const GalleryPage = () => {
  const [category, setCategory] = useState('All');
  const [active, setActive] = useState(null);
  const [galleryItems, setGalleryItems] = useState(fallbackImages);

  useEffect(() => {
    apiRequest('/rooms')
      .then((data) => {
        const rooms = Array.isArray(data.rooms) ? data.rooms : [];
        const roomImages = rooms
          .filter((room) => room.isActive)
          .map((room) => [room.category || room.type || 'Rooms', room.imageUrl || room.images?.[0] || '']);

        if (roomImages.length) {
          setGalleryItems(roomImages);
          setActive(0);
        }
      })
      .catch(() => {
        setGalleryItems(fallbackImages);
      });
  }, []);

  const categories = useMemo(() => {
    const derived = Array.from(new Set(galleryItems.map(([itemCategory]) => itemCategory || 'Rooms')));
    return ['All', ...derived];
  }, [galleryItems]);

  const filtered = useMemo(
    () => galleryItems.filter(([itemCategory]) => category === 'All' || itemCategory === category),
    [category, galleryItems]
  );

  useEffect(() => {
    if (active === null) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActive(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active]);

  const move = (direction) => {
    setActive((current) => (current + direction + filtered.length) % filtered.length);
  };

  return (
    <main>
      <section className={styles.pageHero}>
        <h1>Photo Gallery</h1>
        <p>Explore rooms, dining, wellness, and common areas across LuxStay Business Hotel.</p>
      </section>
      <section className={styles.section}>
        <div className={styles.tabs}>
          {categories.map((item) => (
            <button className={`${styles.tab} ${item === category ? styles.tabActive : ''}`} key={item} onClick={() => { setCategory(item); setActive(null); }}>
              {item}
            </button>
          ))}
        </div>
        <div className={styles.galleryGrid}>
          {filtered.map(([, src], index) => (
            <button className={styles.galleryItem} key={src} onClick={() => setActive(index)}>
              <img src={src} alt={`${category} ${index + 1}`} />
            </button>
          ))}
        </div>
      </section>
      {filtered.length > 0 && active !== null && (
        <div className={styles.lightbox}>
          <img src={filtered[active]?.[1]} alt="Selected gallery item" />
          <div className={styles.lightboxActions}>
            <button className={styles.button} onClick={() => move(-1)}><ChevronLeft size={18} /> Prev</button>
            <button className={styles.button} onClick={() => setActive(null)}><X size={18} /> Close</button>
            <button className={styles.button} onClick={() => move(1)}>Next <ChevronRight size={18} /></button>
          </div>
        </div>
      )}
    </main>
  );
};

export default GalleryPage;
