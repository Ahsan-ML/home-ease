const express = require("express");
const Service = require("../models/Service");
const City = require("../models/City");
const Booking = require("../models/Booking");
const { protect, allow } = require("../middleware/auth");
const { calculatePrice } = require("../utils/price");

const router = express.Router();

// POST /api/bookings
// Body: { serviceId, city, customerName, phone, address, date }
router.post("/", protect, allow("customer"), async (req, res, next) => {
  try {
    const { serviceId, city, customerName, phone, address, date } = req.body;

    // 1. Check that nothing is missing
    if (!serviceId || !city || !customerName || !phone || !address || !date) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }

    // 2. Check the phone number (03001234567)
    if (!/^03\d{9}$/.test(phone)) {
      return res.status(400).json({ message: "Phone must look like 03001234567" });
    }

    // 3. Check the date is a real date and not in the past
    const today = new Date().toISOString().split("T")[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < today) {
      return res.status(400).json({ message: "Please choose today or a future date" });
    }

    // 4. Find the service and the city in the database
    //    (a bad serviceId format throws an error, which the error handler turns into a 400)
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }
    const cityDoc = await City.findOne({ name: city });
    if (!cityDoc) {
      return res.status(400).json({ message: "We do not serve " + city + " yet" });
    }

    // 5. The SERVER calculates the price. The browser cannot choose it.
    const price = calculatePrice(service.basePrice, cityDoc.priceFactor);

    const booking = await Booking.create({
      ref: "HE-" + Date.now().toString().slice(-6),
      customer: req.user._id,
      service: service._id,
      serviceName: service.name,
      customerName: customerName,
      phone: phone,
      address: address,
      city: cityDoc.name,
      date: date,
      price: price
    });

    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
});

// GET /api/bookings
// Customers see their bookings, providers see open requests and their assigned jobs,
// and admins see all bookings.
router.get("/", protect, async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "customer") filter = { customer: req.user._id };
    if (req.user.role === "provider") {
      filter = { $or: [
        { provider: req.user._id },
        { provider: null, status: "Pending" },
        { provider: { $exists: false }, status: "Pending" }
      ] };
    }
    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/bookings/:id/status  { status }
// customer: cancel own Pending booking | provider: Pending->Accepted->Completed | admin: anything
const flow = {
  customer: { Pending: ["Cancelled"] },
  provider: { Pending: ["Accepted"], Accepted: ["Completed"] }
};

router.patch("/:id/status", protect, async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!["Pending", "Accepted", "Completed", "Cancelled"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const role = req.user.role;
    if (role === "customer" && String(booking.customer) !== String(req.user._id)) {
      return res.status(403).json({ message: "This is not your booking" });
    }
    if (role === "provider") {
      if (status === "Accepted" && booking.status === "Pending") {
        if (booking.provider && String(booking.provider) !== String(req.user._id)) {
          return res.status(403).json({ message: "This booking was accepted by another provider" });
        }
        // Claim the request atomically so two providers cannot accept it together.
        const claimed = await Booking.findOneAndUpdate(
          { _id: booking._id, status: "Pending", $or: [{ provider: null }, { provider: { $exists: false } }, { provider: req.user._id }] },
          { $set: { provider: req.user._id, status: "Accepted" } },
          { new: true }
        );
        if (!claimed) return res.status(409).json({ message: "This booking is no longer available" });
        return res.json(claimed);
      }
      if (!booking.provider || String(booking.provider) !== String(req.user._id)) {
        return res.status(403).json({ message: "You can only update bookings assigned to you" });
      }
    }
    if (role !== "admin") {
      const nextAllowed = (flow[role] || {})[booking.status] || [];
      if (!nextAllowed.includes(status)) {
        return res.status(403).json({ message: "You cannot change this booking to " + status });
      }
    }

    booking.status = status;
    await booking.save();
    res.json(booking);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
