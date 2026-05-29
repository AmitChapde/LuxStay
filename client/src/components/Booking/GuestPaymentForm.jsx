import { ArrowRight } from 'lucide-react';
import styles from './GuestPaymentForm.module.css';

const GuestPaymentForm = ({ form, errors, promoCode, setPromoCode, onChange, onSubmit, submitting }) => {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <section className={styles.panel}>
        <h2>Guest Information</h2>
        <div className={styles.grid}>
          <Field name="firstName" placeholder="First Name" value={form.firstName} error={errors.firstName} onChange={onChange} />
          <Field name="lastName" placeholder="Last Name" value={form.lastName} error={errors.lastName} onChange={onChange} />
          <Field name="email" placeholder="Email Address" value={form.email} error={errors.email} onChange={onChange} />
          <div className={styles.phoneGroup}>
            <select name="phoneCode" value={form.phoneCode} onChange={onChange}>
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
            </select>
            <Field name="phone" inputMode="numeric" placeholder="Phone number without country code" value={form.phone} error={errors.phone} onChange={onChange} />
          </div>
          <Field name="city" placeholder="City" value={form.city} error={errors.city} onChange={onChange} />
          <label className={styles.field}>
            <select name="country" value={form.country} onChange={onChange}>
              <option value="" disabled>Country of Residence</option>
              <option value="India">India</option>
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
            </select>
            {errors.country && <span>{errors.country}</span>}
          </label>
        </div>
      </section>

      <section className={styles.panel}>
        <h2>Coupon Code</h2>
        <div className={styles.promo}>
          <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="Promo Code" />
          <span>Try SUMMER20, WELCOME10, FLAT500, or LUXURY15</span>
        </div>
      </section>

      <section className={styles.panel}>
        <h2>Mock Payment</h2>
        <div className={styles.gateway}>
          <label>
            <input type="radio" checked readOnly />
            Credit/Debit Card
          </label>
          <strong>VISA Mastercard UPI Net Banking</strong>
        </div>
        <label className={styles.policy}>
          <input type="checkbox" name="acceptedPolicy" checked={form.acceptedPolicy} onChange={onChange} />
          I have read and accept the Reservation & Cancellation Policy.
        </label>
        {errors.acceptedPolicy && <span className={styles.error}>{errors.acceptedPolicy}</span>}
        <button className={styles.payButton} type="submit" disabled={submitting}>
          {submitting ? 'Creating booking...' : 'Continue to Payment'} <ArrowRight size={18} />
        </button>
      </section>

      <section className={styles.panel}>
        <h2>Reservation Policy and Terms & Conditions</h2>
        <p>Free cancellation up to 24 hours before check-in. Photo ID is required at arrival. This demo uses a mock payment gateway.</p>
      </section>
    </form>
  );
};

const Field = ({ error, ...props }) => (
  <label className={styles.field}>
    <input {...props} />
    {error && <span>{error}</span>}
  </label>
);

export default GuestPaymentForm;
