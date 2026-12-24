import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context.jsx";
import { CATEGORIES } from "../constants.js";
import ServiceCard from "../components/ServiceCard.jsx";

const POPULAR_SERVICES = [
  "Home Shifting (1-2 rooms, same city)",
  "Bed Bug Treatment",
  "AC Compressor Repair",
  "AC Gas Refill",
  "Car Interior Detailing",
  "Bed & Furniture Repair",
  "Fridge Repair",
  "UPS / Inverter Repair",
  "Drain Blockage Cleaning",
  "Furniture Assembly",
  "Microwave / Oven Repair",
  "Curtain & Rod Fitting"
];

export default function Home() {
  const { city } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api("/services?city=" + encodeURIComponent(city))
      .then((list) => setFeatured(POPULAR_SERVICES.map((name) => list.find((s) => s.name === name)).filter(Boolean)))
      .catch(() => {});
  }, [city]);

  return (
    <>
      <div className="hero">
        <div className="container">
          <h1>Home problems?<br />We have got you covered.</h1>
          <p className="lead">Book trusted electricians, plumbers, AC technicians and cleaners.</p>
          <div className="row g-2 mt-3 search-box">
            <div className="col-md-8">
              <input className="form-control" placeholder="What service do you need? e.g. AC, plumbing"
                value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <div className="col-md-4 d-grid">
              <button className="btn btn-orange" onClick={() => navigate("/services?search=" + encodeURIComponent(search))}>Find Services</button>
            </div>
          </div>
        </div>
      </div>

      <div className="trust-strip border-bottom bg-white py-3">
        <div className="container">
          <div className="row g-3 text-center text-md-start">
            <div className="col-6 col-md-3 d-flex align-items-center justify-content-center justify-content-md-start gap-2">
              <i className="bi bi-patch-check-fill text-warning fs-5"></i>
              <span className="small fw-semibold">Verified Professionals</span>
            </div>
            <div className="col-6 col-md-3 d-flex align-items-center justify-content-center justify-content-md-start gap-2">
              <i className="bi bi-cash-coin text-warning fs-5"></i>
              <span className="small fw-semibold">Upfront City Pricing</span>
            </div>
            <div className="col-6 col-md-3 d-flex align-items-center justify-content-center justify-content-md-start gap-2">
              <i className="bi bi-lightning-charge-fill text-warning fs-5"></i>
              <span className="small fw-semibold">Same-Day Availability</span>
            </div>
            <div className="col-6 col-md-3 d-flex align-items-center justify-content-center justify-content-md-start gap-2">
              <i className="bi bi-shield-check text-warning fs-5"></i>
              <span className="small fw-semibold">7-Day Service Warranty</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container my-5">
        <h2>Categories</h2>
        <div className="row g-3">
          {CATEGORIES.map((c) => (
            <div className="col-6 col-md-4 col-lg-2" key={c.name}>
              <div className="card-box category-card" onClick={() => navigate("/services?category=" + encodeURIComponent(c.name))}>
                <i className={"bi " + c.icon}></i>
                <h6 className="mt-2 mb-0">{c.name}</h6>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="container mb-5">
        <h2>Popular Services</h2>
        <div className="row g-3">{featured.map((s) => <ServiceCard key={s._id} s={s} />)}</div>
      </div>

      <div className="container mb-5">
        <h2>How HomeEase Works</h2>
        <div className="row g-3">
          <div className="col-md-4">
            <div className="card-box">
              <div className="fw-bold text-warning mb-1">01. Choose a Service</div>
              <h6 className="fw-bold">Pick your city &amp; service</h6>
              <p className="text-muted small mb-0">Browse transparent city-based rates across 14 home service categories.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card-box">
              <div className="fw-bold text-warning mb-1">02. Schedule a Visit</div>
              <h6 className="fw-bold">Select date &amp; address</h6>
              <p className="text-muted small mb-0">Confirm your booking in seconds with instant status tracking on your dashboard.</p>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card-box">
              <div className="fw-bold text-warning mb-1">03. Job Done Right</div>
              <h6 className="fw-bold">Verified pro arrives on time</h6>
              <p className="text-muted small mb-0">Pay after completion and enjoy a 7-day workmanship warranty on every job.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
