// HomeEase backend - starts the Express server
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

if (!process.env.JWT_SECRET) {
  console.error("Missing JWT_SECRET in .env file");
  process.exit(1);
}

const app = express();

// ----- Middleware (runs on every request) -----
const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    // No Origin is typical for local scripts and server-to-server requests.
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Origin is not allowed by CORS"));
  }
}));
app.use(express.json());  // lets us read JSON sent in request bodies

// ----- Routes -----
app.get("/", (req, res) => {
  res.json({ message: "HomeEase API is running" });
});
app.use("/api/auth", require("./routes/auth"));
app.use("/api/contact", require("./routes/contact"));
app.use("/api/cities", require("./routes/cities"));
app.use("/api/services", require("./routes/services"));
app.use("/api/bookings", require("./routes/bookings"));

// ----- Unknown URL -----
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ----- Error handler (catches errors passed with next(error)) -----
app.use((error, req, res, next) => {
  console.error(error.message);
  // Bad input (wrong id format, failed validation) is the user's mistake -> 400
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  res.status(500).json({ message: "Something went wrong on the server" });
});

// ----- Start -----
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
});
