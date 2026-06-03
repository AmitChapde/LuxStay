import { Users } from 'lucide-react';
import styles from './RoomCard.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

const RoomCard = ({ room, selected, onSelect, onDeselect, onAddToEstimate }) => {
  return (
    <article className={`${styles.card} ${selected ? styles.selected : ''}`}>
      <img src={room.imageUrl} alt={room.name} />
      <div className={styles.content}>
        <div>
          <p className={styles.category}>{room.category}</p>
          <h3>{room.name}</h3>
          <p>{room.description}</p>
        </div>
        <div className={styles.amenities}>
          {room.amenities?.slice(0, 5).map((amenity) => <span key={amenity}>{amenity}</span>)}
        </div>
      </div>
      <div className={styles.side}>
        <span className={styles.guests}><Users size={16} /> Up to {room.maxGuests}</span>
        <strong>{currency.format(room.pricePerNight)}</strong>
        <small>per night + taxes</small>
        <small>{room.availableRooms} rooms available</small>
        {selected ? (
          <button type="button" onClick={onDeselect}>
            Remove selection
          </button>
        ) : (
          <button type="button" onClick={() => onSelect(room)} disabled={!room.availableRooms}>
            Select Room
          </button>
        )}
        <button type="button" className={styles.secondaryButton} onClick={() => onAddToEstimate(room)} disabled={!room.availableRooms}>
          Add to Estimate
        </button>
      </div>
    </article>
  );
};

export default RoomCard;
