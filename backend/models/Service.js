const mongoose = require("mongoose");

const CATEGORIES = [
  "Electrical",
  "Plumbing",
  "AC Repair",
  "Cleaning",
  "Painting",
  "Handyman",
  "Carpentry",
  "Pest Control",
  "Water Tank Cleaning",
  "Appliance Repair",
  "Solar & UPS",
  "Car Care",
  "CCTV & Security",
  "Shifting"
];

const serviceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: CATEGORIES },
  basePrice: { type: Number, required: true, min: 1 }, // Lahore rate in Rs.
  image: { type: String, default: "" }
});

module.exports = mongoose.model("Service", serviceSchema);
module.exports.CATEGORIES = CATEGORIES;
