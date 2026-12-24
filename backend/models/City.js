const mongoose = require("mongoose");

const citySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  // Lahore = 1.00. Islamabad 1.15 means 15% more expensive than Lahore.
  priceFactor: { type: Number, required: true, min: 0.5, max: 2 }
});

module.exports = mongoose.model("City", citySchema);
