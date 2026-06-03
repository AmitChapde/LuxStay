# LuxStay Business Hotel Booking

A MERN hotel booking application with customer booking flow, dummy payment, authentication, admin dashboard, booking management, and customer management.

## Tech Stack

- Frontend: React, Vite, React Router, Context API, CSS Modules, vanilla CSS
- Backend: Node.js, Express, MongoDB, Mongoose, JWT authentication
- Payment: Dummy/mock payment flow

## Features

- User authentication and role-based access (customer and admin)
- Room availability search with dynamic date and guest filtering
- Admin dashboard for room, booking, and customer management
- Booking history, confirmation page, and dummy payment flow
- Responsive gallery, facility pages, and property information section
- Coupon validation, booking pricing utility, and error-friendly UI messages

## Folder Structure

```text
/
├─ package.json
├─ README.md
├─ client/
│  ├─ package.json
│  ├─ vite.config.js
│  ├─ index.html
│  ├─ src/
│  │  ├─ main.jsx
│  │  ├─ App.jsx
│  │  ├─ api/
│  │  │  └─ client.js
│  │  ├─ assets/
│  │  ├─ components/
│  │  │  ├─ ProtectedRoute.jsx
│  │  │  ├─ Admin/
│  │  │  │  ├─ AdminNav.jsx
│  │  │  │  └─ AdminNav.module.css
│  │  │  ├─ Booking/
│  │  │  │  ├─ GuestPaymentForm.jsx
│  │  │  │  ├─ GuestPaymentForm.module.css
│  │  │  │  ├─ ReservationSummary.jsx
│  │  │  │  ├─ ReservationSummary.module.css
│  │  │  │  ├─ RoomCard.jsx
│  │  │  │  ├─ RoomCard.module.css
│  │  │  │  ├─ SearchBar.jsx
│  │  │  │  └─ SearchBar.module.css
│  │  │  └─ Header/
│  │  │     ├─ Header.jsx
│  │  │     └─ Header.module.css
│  │  ├─ context/
│  │  │  └─ AuthContext.jsx
│  │  ├─ pages/
│  │  │  ├─ AdminBookings.jsx
│  │  │  ├─ AdminCustomers.jsx
│  │  │  ├─ AdminDashboard.jsx
│  │  │  ├─ AdminPages.module.css
│  │  │  ├─ AdminRooms.jsx
│  │  │  ├─ AuthPages.module.css
│  │  │  ├─ BookingConfirmation.jsx
│  │  │  ├─ BookingPage.jsx
│  │  │  ├─ BookingPage.module.css
│  │  │  ├─ FacilitiesPage.jsx
│  │  │  ├─ GalleryPage.jsx
│  │  │  ├─ HomePage.jsx
│  │  │  ├─ LoginPage.jsx
│  │  │  ├─ MarketingPages.module.css
│  │  │  ├─ MyBookings.jsx
│  │  │  ├─ PaymentGatewayPage.jsx
│  │  │  ├─ PropertyInfoPage.jsx
│  │  │  ├─ RegisterPage.jsx
│  │  │  └─ TablePages.module.css
│  │  └─ styles/
│  │     └─ global.css
├─ docs/
│  └─ API.md
└─ server/
   ├─ package.json
   ├─ src/
   │  ├─ app.js
   │  ├─ server.js
   │  ├─ config/
   │  │  └─ db.js
   │  ├─ controllers/
   │  │  ├─ adminController.js
   │  │  ├─ authController.js
   │  │  ├─ bookingController.js
   │  │  ├─ couponController.js
   │  │  ├─ paymentController.js
   │  │  └─ roomController.js
   │  ├─ middleware/
   │  │  ├─ auth.js
   │  │  ├─ errorHandler.js
   │  │  └─ validate.js
   │  ├─ models/
   │  │  ├─ Booking.js
   │  │  ├─ Coupon.js
   │  │  ├─ Room.js
   │  │  └─ User.js
   │  ├─ routes/
   │  │  ├─ adminRoutes.js
   │  │  ├─ authRoutes.js
   │  │  ├─ bookingRoutes.js
   │  │  ├─ couponRoutes.js
   │  │  ├─ paymentRoutes.js
   │  │  └─ roomRoutes.js
   │  ├─ scripts/
   │  │  └─ ensureDemoAdmins.js
   │  ├─ seed/
   │  │  ├─ defaultRooms.js
   │  │  └─ seed.js
   │  ├─ utils/
   │  │  ├─ pricing.js
   │  │  └─ token.js
   │  └─ validations/
   │     ├─ adminValidation.js
   │     ├─ authValidation.js
   │     ├─ bookingValidation.js
   │     ├─ paymentValidation.js
   │     └─ roomValidation.js
```

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Create `server/.env` from `server/.env.example` and set the environment variables.

   Example `server/.env`:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/trinity_suites
   JWT_SECRET=replace-with-a-long-secret
   CLIENT_URL=http://localhost:5173
   ```

   Create `client/.env` with the frontend API URL:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

3. Seed demo data:

```bash
npm run seed --prefix server
```

4. Run frontend and backend:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000`

## Demo Admin Login

- Email: `admin@luxstay.com`
- Password: `admin123`

## AI Usage Disclosure

This project was developed primarily through independent implementation. AI tools (ChatGPT) were used sparingly for limited support such as boilerplate generation, documentation assistance, and occasional code review, while all core development, integration, and decision-making were handled manually.

## Hosting Notes

Deployment Details

- Frontend: Vercel
- Backend: Render
- Database: MongoDB 

Set `VITE_API_URL` on the frontend to the deployed backend API URL.

## Performance Note

Website is hosted on **Render's free plan**, the first API request may delay by 30–60 seconds as Render spins up the instance after inactivity. Subsequent requests within an active session will be faster.
# LuxStay
