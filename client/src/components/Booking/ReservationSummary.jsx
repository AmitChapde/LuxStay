import styles from './ReservationSummary.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const ReservationSummary = ({ selectedRoom, search, totals }) => {
  return (
    <aside className={styles.summary}>
      <h2>Price Summary</h2>
      <div className={styles.dates}>
        <div>
          <span>Check In</span>
          <strong>{search.checkIn}</strong>
        </div>
        <div>
          <span>{totals.nights} night</span>
        </div>
        <div>
          <span>Check Out</span>
          <strong>{search.checkOut}</strong>
        </div>
      </div>
      {selectedRoom ? (
        <>
          <p className={styles.roomName}>{selectedRoom.name}</p>
          <Row label="Rooms / Guests" value={`${search.rooms || 1} room(s), ${search.guests} guest(s)`} />
          <Row label="Room Charges" value={currency.format(totals.subTotal)} />
          <Row label="Promo Discount" value={`-${currency.format(totals.discount)}`} />
          <Row label="Taxable Amount" value={currency.format(totals.taxableAmount || 0)} />
          <Row label={`Taxes (${totals.taxRate || 12}%)`} value={currency.format(totals.taxes)} />
          <div className={styles.total}>
            <span>Grand Total</span>
            <strong>{currency.format(totals.grandTotal)}</strong>
          </div>
        </>
      ) : (
        <p className={styles.empty}>Select a room to calculate your total.</p>
      )}
    </aside>
  );
};

const Row = ({ label, value }) => (
  <div className={styles.row}>
    <span>{label}</span>
    <strong>{value}</strong>
  </div>
);

export default ReservationSummary;
