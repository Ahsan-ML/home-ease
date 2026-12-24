import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context.jsx";
import { CATEGORIES } from "../constants.js";

export default function ServiceCard({ s }) {
  const { openBooking, user } = useApp();
  const navigate = useNavigate();
  const [imgIndex, setImgIndex] = useState(0);
  const category = CATEGORIES.find((c) => c.name === s.category);
  const slug = (s.category || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const sources = [
    ...(s.image ? ["/" + s.image] : []),
    ...(slug ? ["/images/categories/" + slug + ".jpg"] : [])
  ];
  const currentSrc = sources[imgIndex];

  return (
    <div className="col-md-6 col-lg-4 col-xl-3">
      <div className="card-box d-flex flex-column">
        {/* If the picture is missing, fall back to category image, then category icon */}
        <div className="photo-box">
          <i className={"bi " + (category ? category.icon : "bi-tools")}></i>
          {currentSrc && (
            <img
              src={currentSrc}
              alt={s.name}
              loading="lazy"
              onError={() => setImgIndex((i) => i + 1)}
            />
          )}
        </div>
        <span className="badge bg-light text-dark border align-self-start mb-2">{s.category}</span>
        <h6>{s.name}</h6>
        <div className="price mb-3"><small className="text-muted fw-normal">From</small> Rs. {s.price}</div>
        {user?.role === "provider" ? (
          <button className="btn btn-outline-primary mt-auto" onClick={() => navigate("/dashboard")}>View Job Requests</button>
        ) : user?.role === "admin" ? (
          <button className="btn btn-outline-secondary mt-auto" onClick={() => navigate("/dashboard")}>Manage Services</button>
        ) : (
          <button className="btn btn-orange mt-auto" onClick={() => openBooking(s)}>Book Now</button>
        )}
      </div>
    </div>
  );
}
