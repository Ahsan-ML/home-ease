import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useApp } from "../context.jsx";

export default function Navbar() {
  const { user, logout, cities, city, chooseCity } = useApp();
  const [open, setOpen] = useState(false); // phone menu open or closed
  const close = () => setOpen(false);

  return (
    <nav className="navbar navbar-expand-lg bg-white shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/"><i className="bi bi-house-gear-fill"></i> HomeEase</Link>

        {/* City dropdown is outside the collapsed menu so it is always visible */}
        <div className="d-flex align-items-center ms-auto ms-lg-3 me-2 me-lg-3">
          <i className="bi bi-geo-alt-fill city-icon me-1"></i>
          <select className="form-select form-select-sm city-select" value={city} onChange={(e) => chooseCity(e.target.value)}>
            {cities.length === 0 && <option>{city}</option>}
            {cities.map((c) => <option key={c._id}>{c.name}</option>)}
          </select>
        </div>

        <button className="navbar-toggler" onClick={() => setOpen(!open)}><span className="navbar-toggler-icon"></span></button>

        <div className={"collapse navbar-collapse" + (open ? " show" : "")}>
          <ul className="navbar-nav me-auto">
            <li className="nav-item"><NavLink className="nav-link" to="/" onClick={close}>Home</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/services" onClick={close}>Services</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/dashboard" onClick={close}>Dashboard</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="/contact" onClick={close}>Contact</NavLink></li>
          </ul>
          {user ? (
            <div>
              <span className="me-2">{user.name} ({user.role})</span>
              <button className="btn btn-sm btn-outline-danger" onClick={() => { close(); logout(); }}>Logout</button>
            </div>
          ) : (
            <Link className="btn btn-orange btn-sm" to="/login" onClick={close}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
