import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useApp } from "./context.jsx";
import Navbar from "./components/Navbar.jsx";
import BookingModal from "./components/BookingModal.jsx";
import Home from "./pages/Home.jsx";
import Services from "./pages/Services.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Contact from "./pages/Contact.jsx";
import Auth from "./pages/Auth.jsx";

export default function App() {
  const { message } = useApp();
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/services" element={<Services />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Auth />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      <footer className="footer pt-5 pb-4 mt-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-md-4">
              <h5 className="text-white fw-bold mb-2">HomeEase</h5>
              <p className="small mb-2">
                On-demand home maintenance, repair, and shifting services across 12 cities in Pakistan.
                Background-verified technicians, upfront pricing, and a 7-day service warranty.
              </p>
            </div>
            <div className="col-6 col-md-2">
              <h6 className="text-white fw-semibold mb-2">Services</h6>
              <ul className="list-unstyled small footer-links">
                <li><Link to="/services?category=Electrical">Electrical</Link></li>
                <li><Link to="/services?category=Plumbing">Plumbing</Link></li>
                <li><Link to="/services?category=AC%20Repair">AC Repair</Link></li>
                <li><Link to="/services?category=Cleaning">Cleaning</Link></li>
                <li><Link to="/services">All Services</Link></li>
              </ul>
            </div>
            <div className="col-6 col-md-3">
              <h6 className="text-white fw-semibold mb-2">Company</h6>
              <ul className="list-unstyled small footer-links">
                <li><Link to="/">Home</Link></li>
                <li><Link to="/contact">Contact &amp; Support</Link></li>
                <li><Link to="/login">Customer &amp; Provider Login</Link></li>
                <li><Link to="/dashboard">My Bookings</Link></li>
              </ul>
            </div>
            <div className="col-md-3">
              <h6 className="text-white fw-semibold mb-2">Support</h6>
              <div className="small">
                <div className="mb-1"><i className="bi bi-telephone me-2"></i>+92 42 111 466 332</div>
                <div className="mb-1"><i className="bi bi-envelope me-2"></i>support@homeease.pk</div>
                <div className="mb-1"><i className="bi bi-geo-alt me-2"></i>Lahore, Karachi, Islamabad &amp; 9 more cities</div>
                <div><i className="bi bi-clock me-2"></i>Mon – Sun: 8:00 AM – 10:00 PM</div>
              </div>
            </div>
          </div>
          <hr className="border-secondary my-4" />
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center small gap-2">
            <span>&copy; 2026 HomeEase Technologies (Pvt.) Ltd. All rights reserved.</span>
            <span>Verified Technicians &bull; Transparent Pricing &bull; 7-Day Warranty</span>
          </div>
        </div>
      </footer>

      <BookingModal />

      {/* Small message popup */}
      <div className="toast-container position-fixed bottom-0 end-0 p-3 toast-box">
        {message && <div className="toast show text-bg-dark"><div className="toast-body">{message}</div></div>}
      </div>
    </>
  );
}
