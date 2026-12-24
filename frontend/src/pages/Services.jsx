import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../context.jsx";
import { CATEGORIES } from "../constants.js";
import ServiceCard from "../components/ServiceCard.jsx";

export default function Services() {
  const { city } = useApp();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [sort, setSort] = useState("");
  const [list, setList] = useState([]);

  // When we arrive from the Home page (new URL values), update the filters
  useEffect(() => {
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "");
  }, [params]);

  // Ask the server for services whenever a filter or the city changes
  useEffect(() => {
    const query = new URLSearchParams({ city, search, category, sort }).toString();
    api("/services?" + query).then(setList).catch(() => setList([]));
  }, [city, search, category, sort]);

  return (
    <div className="container my-4">
      <h2>All Services</h2>
      <div className="row g-2 mb-4">
        <div className="col-md-5"><input className="form-control" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <div className="col-md-4">
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-md-3">
          <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="">Sort by</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
          </select>
        </div>
      </div>
      <div className="row g-3">
        {list.map((s) => <ServiceCard key={s._id} s={s} />)}
        {list.length === 0 && <p className="text-muted">No services found.</p>}
      </div>
    </div>
  );
}
