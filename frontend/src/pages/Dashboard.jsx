import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context.jsx";
import { CATEGORIES } from "../constants.js";
import { downloadBookingReceipt } from "../utils/receipt.js";

// Table of bookings. Which buttons show depends on the role and the booking status.
function BookingTable({ list, role, onChange, customerEmail }) {
  return (
    <div className="table-responsive card-box">
      <table className="table align-middle mb-0">
        <thead><tr><th>Ref</th><th>Service</th><th>Customer</th><th>Date</th><th>Price</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {list.map((b) => (
            <tr key={b._id}>
              <td>{b.ref}</td>
              <td>{b.serviceName}</td>
              <td>{b.customerName}<br /><small className="text-muted">{b.phone} - {b.address}, {b.city}</small></td>
              <td>{b.date}</td>
              <td>Rs. {b.price}</td>
              <td><span className={"badge status-" + b.status}>{b.status}</span></td>
              <td>
                {role === "customer" && b.status === "Pending" &&
                  <button className="btn btn-sm btn-outline-danger" onClick={() => onChange(b, "Cancelled")}>Cancel</button>}
                {role !== "customer" && b.status === "Pending" &&
                  <button className="btn btn-sm btn-success" onClick={() => onChange(b, "Accepted")}>Accept</button>}
                {role !== "customer" && b.status === "Accepted" &&
                  <button className="btn btn-sm btn-primary" onClick={() => onChange(b, "Completed")}>Mark Completed</button>}
                {role === "admin" && b.status !== "Cancelled" &&
                  <button className="btn btn-sm btn-outline-danger ms-1" onClick={() => onChange(b, "Cancelled")}>Cancel</button>}
                {role === "customer" &&
                  <button className="btn btn-sm btn-outline-primary" onClick={() => downloadBookingReceipt(b, customerEmail)}>Download Receipt</button>}
              </td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan="7" className="text-center text-muted">No bookings yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

export default function Dashboard() {
  const { user, toast } = useApp();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0].name, basePrice: "" });
  const isAdmin = user && user.role === "admin";

  function load() {
    api("/bookings").then(setBookings).catch((e) => toast(e.message));
    if (isAdmin) {
      api("/services").then(setServices).catch(() => {});
      api("/contact").then(setMessages).catch(() => {});
    }
  }
  useEffect(() => { if (user) load(); }, [user]);

  if (!user) return <Navigate to="/login" />;

  function changeStatus(booking, status) {
    api("/bookings/" + booking._id + "/status", { method: "PATCH", body: { status } })
      .then(() => { toast("Booking " + booking.ref + " is now " + status); load(); })
      .catch((e) => toast(e.message));
  }

  function addService() {
    api("/services", { method: "POST", body: form })
      .then(() => { setForm({ ...form, name: "", basePrice: "" }); toast("Service added"); load(); })
      .catch((e) => toast(e.message));
  }

  function deleteService(id) {
    if (!window.confirm("Delete this service?")) return;
    api("/services/" + id, { method: "DELETE" }).then(() => { toast("Service deleted"); load(); }).catch((e) => toast(e.message));
  }

  const total = bookings.reduce((sum, b) => sum + b.price, 0);

  return (
    <div className="container my-4">
      <h2>{user.role.toUpperCase()} Dashboard</h2>

      {user.role === "customer" && <p>Hello {user.name}, here are your bookings:</p>}
      {user.role === "provider" && <p>Open job requests and jobs assigned to you. Accept an open request to claim it.</p>}

      {isAdmin && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-md-4"><div className="card-box text-center"><h3>{bookings.length}</h3>Total Bookings</div></div>
            <div className="col-md-4"><div className="card-box text-center"><h3>{services.length}</h3>Services</div></div>
            <div className="col-md-4"><div className="card-box text-center"><h3>Rs. {total}</h3>Booking Value</div></div>
          </div>

          <h4>Manage Services</h4>
          <div className="row g-2 mb-2">
            <div className="col-md-4"><input className="form-control" placeholder="Service name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="col-md-3">
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
              </select>
            </div>
            <div className="col-md-3"><input type="number" className="form-control" placeholder="Base price in Rs. (Lahore rate)" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} /></div>
            <div className="col-md-2 d-grid"><button className="btn btn-orange" onClick={addService}>+ Add</button></div>
          </div>
          <div className="table-responsive card-box mb-4">
            <table className="table align-middle mb-0">
              <thead><tr><th>Name</th><th>Category</th><th>Base Price (Lahore)</th><th></th></tr></thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td><td>{s.category}</td><td>Rs. {s.basePrice}</td>
                    <td><button className="btn btn-sm btn-outline-danger" onClick={() => deleteService(s._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h4>All Bookings</h4>
        </>
      )}

      <BookingTable list={bookings} role={user.role} onChange={changeStatus} customerEmail={user.email} />

      {isAdmin && (
        <>
          <h4 className="mt-4">Contact Messages</h4>
          <div className="table-responsive card-box">
            <table className="table mb-0">
              <thead><tr><th>Name</th><th>Email</th><th>Message</th></tr></thead>
              <tbody>
                {messages.map((m) => <tr key={m._id}><td>{m.name}</td><td>{m.email}</td><td>{m.message}</td></tr>)}
                {messages.length === 0 && <tr><td colSpan="3" className="text-center text-muted">No messages.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
