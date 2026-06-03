import styles from './ReservationSummary.module.css';

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const ReservationSummary = ({ selectedRoom, search, totals, estimateItems = [], onUpdateEstimate, onRemoveEstimate }) => {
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
      {estimateItems.length > 0 && (
        <div className={styles.cart}>
          <h3>Estimate Cart</h3>
          {estimateItems.map((item) => (
            <div className={styles.cartRow} key={item._id}>
              <span>{item.name}</span>
              <select value={item.quantity} onChange={(event) => onUpdateEstimate(item._id, event.target.value)}>
                {Array.from({ length: Number(item.availableRooms || item.totalRooms || item.inventory || 1) }, (_, index) => index + 1).map((quantity) => (
                  <option key={quantity} value={quantity}>{quantity}</option>
                ))}
              </select>
              <button type="button" onClick={() => onRemoveEstimate(item._id)}>Remove</button>
            </div>
          ))}
          <p>Use Select Room on a room card for checkout. This cart is for calculation.</p>
        </div>
      )}
      {selectedRoom || estimateItems.length ? (
        <>
          {selectedRoom && <p className={styles.roomName}>Checkout room: {selectedRoom.name}</p>}
          <Row label="Rooms / Guests" value={estimateItems.length ? `${estimateItems.reduce((sum, item) => sum + item.quantity, 0)} room(s), ${search.guests} guest(s)` : `${search.rooms || 1} room(s), ${search.guests} guest(s)`} />
          <Row label="Room Charges" value={currency.format(totals.subTotal)} />
          <Row label="Promo Discount" value={`-${currency.format(totals.discount)}`} />
          <Row label="Taxable Amount" value={currency.format(totals.taxableAmount || 0)} />
          <Row label={totals.taxRate === 'mixed' ? 'Taxes' : `Taxes (${totals.taxRate || 12}%)`} value={currency.format(totals.taxes)} />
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
