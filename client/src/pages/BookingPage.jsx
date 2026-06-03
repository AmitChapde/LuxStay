import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest } from "../api/client.js";
import GuestPaymentForm from "../components/Booking/GuestPaymentForm.jsx";
import ReservationSummary from "../components/Booking/ReservationSummary.jsx";
import RoomCard from "../components/Booking/RoomCard.jsx";
import SearchBar from "../components/Booking/SearchBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import styles from "./BookingPage.module.css";

const today = new Date();
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
const toInputDate = (date) => date.toISOString().slice(0, 10);

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phoneCode: "+91",
  phone: "",
  city: "",
  country: "India",
  acceptedPolicy: true,
};

const BookingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [queryParams] = useSearchParams();
  const [search, setSearch] = useState({
    checkIn: queryParams.get("checkIn") || toInputDate(today),
    checkOut: queryParams.get("checkOut") || toInputDate(tomorrow),
    guests: queryParams.get("guests") || "1",
    rooms: queryParams.get("rooms") || "1",
  });
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [estimateItems, setEstimateItems] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [promoCode, setPromoCode] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const [firstName = "", ...rest] = user.name.split(" ");
    setForm((current) => ({
      ...current,
      firstName,
      lastName: rest.join(" "),
      email: user.email || "",
      phone: user.phone || "",
      city: user.city || "",
      country: user.country || "India",
    }));
  }, [user]);

  const nights = useMemo(() => {
    const diff =
      new Date(search.checkOut).getTime() - new Date(search.checkIn).getTime();
    return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 1);
  }, [search]);

  const totals = useMemo(() => {
    const subTotal = selectedRoom
      ? selectedRoom.pricePerNight * nights * Number(search.rooms || 1)
      : 0;
    const code = promoCode.trim().toUpperCase();
    const discount =
      code === "WELCOME10"
        ? Math.round(subTotal * 0.1)
        : code === "SUMMER20"
          ? Math.round(subTotal * 0.2)
          : code === "FLAT500"
            ? Math.min(500, subTotal)
            : code === "LUXURY15"
              ? Math.round(subTotal * 0.15)
              : 0;
    const taxableAmount = subTotal - discount;
    const taxRate = selectedRoom?.taxRate ?? 12;
    const taxes = Math.round(taxableAmount * (taxRate / 100));
    return {
      nights,
      subTotal,
      discount,
      taxableAmount,
      taxRate,
      taxes,
      grandTotal: taxableAmount + taxes,
    };
  }, [selectedRoom, nights, promoCode]);

  const estimateTotals = useMemo(() => {
    const subTotal = estimateItems.reduce(
      (sum, item) => sum + item.pricePerNight * nights * item.quantity,
      0,
    );
    const code = promoCode.trim().toUpperCase();
    const discount =
      code === "WELCOME10"
        ? Math.round(subTotal * 0.1)
        : code === "SUMMER20"
          ? Math.round(subTotal * 0.2)
          : code === "FLAT500"
            ? Math.min(500, subTotal)
            : code === "LUXURY15"
              ? Math.round(subTotal * 0.15)
              : 0;
    const taxableAmount = subTotal - discount;
    const taxes = estimateItems.reduce((sum, item) => {
      const lineSubtotal = item.pricePerNight * nights * item.quantity;
      const lineShare = subTotal ? lineSubtotal / subTotal : 0;
      const lineDiscount = Math.round(discount * lineShare);
      return (
        sum +
        Math.round((lineSubtotal - lineDiscount) * ((item.taxRate ?? 12) / 100))
      );
    }, 0);
    return {
      nights,
      subTotal,
      discount,
      taxableAmount,
      taxRate: "mixed",
      taxes,
      grandTotal: taxableAmount + taxes,
    };
  }, [estimateItems, nights, promoCode]);

  const fetchRooms = async (event) => {
    event?.preventDefault();
    if (
      new Date(search.checkIn) < new Date(toInputDate(today)) ||
      new Date(search.checkOut) <= new Date(search.checkIn)
    ) {
      setErrors((current) => ({
        ...current,
        dates: "Select today or a future date, and check-out after check-in",
      }));
      setRooms([]);
      setSelectedRoom(null);
      return;
    }
    if (Number(search.guests) < 1 || Number(search.rooms) < 1) {
      setErrors((current) => ({
        ...current,
        dates: "Select at least 1 guest and 1 room.",
      }));
      setRooms([]);
      setSelectedRoom(null);
      return;
    }
    setLoading(true);
    setMessage("");
    setErrors((current) => ({ ...current, dates: "" }));
    try {
      const params = new URLSearchParams(search).toString();
      const data = await apiRequest(`/rooms?${params}`);
      const availableRooms = Array.isArray(data.rooms) ? data.rooms : [];
      setRooms(availableRooms);
      setSelectedRoom(
        (current) =>
          availableRooms.find((room) => room._id === current?._id) ||
          availableRooms[0] ||
          null,
      );
      setEstimateItems((current) =>
        current.filter((item) =>
          availableRooms.some((room) => room._id === item._id),
        ),
      );
      if (!availableRooms.length)
        setMessage(
          "No rooms are available for the selected dates, guests, and room count. Try different dates or reduce the room count.",
        );
    } catch (error) {
      setRooms([]);
      setSelectedRoom(null);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const validate = () => {
    const nextErrors = {};
    if (!selectedRoom) nextErrors.room = "Please select a room";
    if (!form.firstName.trim()) nextErrors.firstName = "Required";
    if (!form.lastName.trim()) nextErrors.lastName = "Required";
    if (!/^\S+@\S+\.\S+$/.test(form.email))
      nextErrors.email = "Valid email required";
    if (!/^[0-9]{7,15}$/.test(form.phone))
      nextErrors.phone = "Valid phone required";
    if (!form.city.trim()) nextErrors.city = "Required";
    if (!form.country) nextErrors.country = "Country is required";
    if (!form.acceptedPolicy)
      nextErrors.acceptedPolicy = "Policy acceptance is required";
    if (Number(search.guests) < 1) nextErrors.dates = "Select at least 1 guest";
    if (Number(search.rooms) < 1) nextErrors.dates = "Select at least 1 room";
    if (
      selectedRoom &&
      Number(search.rooms) >
        Number(
          selectedRoom.availableRooms ||
            selectedRoom.totalRooms ||
            selectedRoom.inventory ||
            0,
        )
    )
      nextErrors.room = "Selected room count is no longer available";
    if (new Date(search.checkIn) < new Date(toInputDate(today)))
      nextErrors.dates = "Check-in cannot be in the past";
    if (new Date(search.checkOut) <= new Date(search.checkIn))
      nextErrors.dates = "Check-out must be after check-in";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onChange = (event) => {
    const { name, value, checked, type } = event.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 15) : value;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : nextValue,
    }));
  };

  const addToEstimate = (room) => {
    setEstimateItems((current) => {
      const existing = current.find((item) => item._id === room._id);
      const maxQuantity = Number(
        room.availableRooms || room.totalRooms || room.inventory || 1,
      );

      if (existing) {
        return current.map((item) =>
          item._id === room._id
            ? { ...item, quantity: Math.min(item.quantity + 1, maxQuantity) }
            : item,
        );
      }

      return [...current, { ...room, quantity: 1 }];
    });
  };

  const updateEstimateQuantity = (roomId, quantity) => {
    setEstimateItems((current) =>
      current.map((item) => {
        if (item._id !== roomId) return item;
        const maxQuantity = Number(
          item.availableRooms || item.totalRooms || item.inventory || 1,
        );
        return {
          ...item,
          quantity: Math.max(1, Math.min(Number(quantity), maxQuantity)),
        };
      }),
    );
  };

  const removeEstimateItem = (roomId) => {
    setEstimateItems((current) =>
      current.filter((item) => item._id !== roomId),
    );
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!user) {
      navigate("/login");
      return;
    }

    if (!validate()) return;

    setSubmitting(true);
    try {
      const bookingData = await apiRequest("/bookings", {
        method: "POST",
        body: {
          roomId: selectedRoom._id,
          guest: form,
          checkIn: search.checkIn,
          checkOut: search.checkOut,
          guests: Number(search.guests),
          rooms: Number(search.rooms || 1),
          couponCode: promoCode,
          promoCode,
          paymentDetails: { method: "card" },
          acceptedPolicy: form.acceptedPolicy,
        },
      });

      setMessage(
        `Booking created. Reference ${bookingData.booking.bookingRef || bookingData.booking.bookingCode}`,
      );
      navigate(`/payment?bookingId=${bookingData.booking._id}`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main>
      <section className={styles.hero}>
        <div>
          <p>LuxStay Business Hotel Bangalore</p>
          <h1>Find the right suite for your stay</h1>
          <span>
            Live availability, transparent taxes, coupons, and secure mock
            checkout.
          </span>
        </div>
      </section>
      <div className={styles.searchWrap}>
        <SearchBar
          search={search}
          setSearch={setSearch}
          onSubmit={fetchRooms}
        />
      </div>
      <div className={styles.layout}>
        <section className={styles.left}>
          {message && <div className={styles.notice}>{message}</div>}
          {errors.dates && <div className={styles.notice}>{errors.dates}</div>}
          <section className={styles.rooms}>
            <h1>Choose Your Suite</h1>
            {loading ? (
              <p>Loading available suites...</p>
            ) : (
              rooms.map((room) => (
                <RoomCard
                  key={room._id}
                  room={room}
                  selected={selectedRoom?._id === room._id}
                  onSelect={setSelectedRoom}
                  onDeselect={() => setSelectedRoom(null)}
                  onAddToEstimate={addToEstimate}
                />
              ))
            )}
            {!loading && !rooms.length && (
              <p>No suites match the current search.</p>
            )}
          </section>
          <GuestPaymentForm
            form={form}
            errors={errors}
            promoCode={promoCode}
            setPromoCode={setPromoCode}
            onChange={onChange}
            onSubmit={submitBooking}
            submitting={submitting}
          />
          <InfoTabs />
        </section>
        <div className={styles.right}>
          <ReservationSummary
            selectedRoom={selectedRoom}
            search={search}
            totals={estimateItems.length ? estimateTotals : totals}
            estimateItems={estimateItems}
            onUpdateEstimate={updateEstimateQuantity}
            onRemoveEstimate={removeEstimateItem}
          />
        </div>
      </div>
    </main>
  );
};

const InfoTabs = () => (
  <section className={styles.tabs}>
    <div className={styles.tabBody}>
      <p>
        Business-friendly serviced suites with Wi-Fi, breakfast, laundry access,
        kitchenette options, and central Bangalore connectivity.
      </p>
    </div>
  </section>
);

export default BookingPage;
