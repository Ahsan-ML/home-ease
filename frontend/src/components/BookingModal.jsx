import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context.jsx";
import { downloadBookingReceipt } from "../utils/receipt.js";

export default function BookingModal() {
  const { bookingService: s, closeBooking, user, city, toast } = useApp();
  const navigate = useNavigate();
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({ customerName: user ? user.name : "", phone: "", address: "", date: today });
  const [busy, setBusy] = useState(false);

  if (!s) return null; // popup is hidden until a service is chosen

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit() {
    setBusy(true);
    try {
      // We send the service and city only. The SERVER works out the price.
      const booking = await api("/bookings", {
        method: "POST",
        body: { serviceId: s._id, city, ...form }
      });
      await downloadBookingReceipt(booking, user.email);
      toast("Booking created. Your receipt PDF was downloaded.");
      setForm({ ...form, phone: "", address: "" });
      closeBooking();
      navigate("/dashboard");
    } catch (error) {
      toast(error.message);
    }
    setBusy(false);
  }

  return (
    <>
      <div className="modal d-block" tabIndex="-1">
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Book: {s.name}</h5>
              <button className="btn-close" onClick={closeBooking}></button>
            </div>
            <div className="modal-body">
              <input name="customerName" className="form-control mb-2" placeholder="Your name" value={form.customerName} onChange={change} />
              <input className="form-control mb-2" value={city} readOnly />
              <input name="phone" className="form-control mb-2" placeholder="Phone (03001234567)" value={form.phone} onChange={change} />
              <input name="address" className="form-control mb-2" placeholder="Address" value={form.address} onChange={change} />
              <input name="date" type="date" className="form-control mb-2" min={today} value={form.date} onChange={change} />
              <p className="price mb-0">Starting price in {city}: Rs. {s.price}</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-light" onClick={closeBooking}>Cancel</button>
              <button className="btn btn-orange" onClick={submit} disabled={busy}>Confirm Booking</button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop show"></div>
    </>
  );
}
