// Shared data for the whole app: logged-in user, selected city, toast message, booking popup.
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "./api";

const AppContext = createContext();
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState(localStorage.getItem("city") || "Lahore");
  const [message, setMessage] = useState("");
  const [bookingService, setBookingService] = useState(null);

  // Load the city list once
  useEffect(() => {
    api("/cities").then(setCities).catch(() => toast("Cannot reach the server. Is the backend running?"));
  }, []);

  // If a token is saved, check it is still valid
  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api("/auth/me")
      .then((u) => { setUser(u); localStorage.setItem("user", JSON.stringify(u)); })
      .catch(() => logout(true));
  }, []);

  function toast(text) {
    setMessage(text);
    setTimeout(() => setMessage(""), 3500);
  }

  function chooseCity(name) {
    setCity(name);
    localStorage.setItem("city", name);
    toast("Showing prices for " + name);
  }

  function saveLogin(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout(silent) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    if (!silent) navigate("/");
  }

  function openBooking(service) {
    if (!user) {
      toast("Please login to book a service");
      navigate("/login");
    } else if (user.role !== "customer") {
      toast("Only customers can book services");
    } else {
      setBookingService(service);
    }
  }

  const value = {
    user, cities, city, chooseCity, message, toast, saveLogin, logout,
    bookingService, openBooking, closeBooking: () => setBookingService(null)
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
