import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header/Header.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminBookings from './pages/AdminBookings.jsx';
import AdminCustomers from './pages/AdminCustomers.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminRooms from './pages/AdminRooms.jsx';
import BookingConfirmation from './pages/BookingConfirmation.jsx';
import BookingPage from './pages/BookingPage.jsx';
import FacilitiesPage from './pages/FacilitiesPage.jsx';
import GalleryPage from './pages/GalleryPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MyBookings from './pages/MyBookings.jsx';
import PaymentGatewayPage from './pages/PaymentGatewayPage.jsx';
import PropertyInfoPage from './pages/PropertyInfoPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/rooms" element={<BookingPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/payment" element={<ProtectedRoute><PaymentGatewayPage /></ProtectedRoute>} />
        <Route path="/booking/confirmation" element={<ProtectedRoute><BookingConfirmation /></ProtectedRoute>} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/facilities" element={<FacilitiesPage />} />
        <Route path="/property-info" element={<PropertyInfoPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/bookings" element={<ProtectedRoute adminOnly><AdminBookings /></ProtectedRoute>} />
        <Route path="/admin/rooms" element={<ProtectedRoute adminOnly><AdminRooms /></ProtectedRoute>} />
        <Route path="/admin/customers" element={<ProtectedRoute adminOnly><AdminCustomers /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
