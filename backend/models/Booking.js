const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true }, // e.g. HE-482913
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    serviceName: { type: String, required: true }, // saved copy, in case the service is deleted later
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, match: /^03\d{9}$/ },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    price: { type: Number, required: true }, // price at the time of booking
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Completed", "Cancelled"],
      default: "Pending"
    }
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("Booking", bookingSchema);
