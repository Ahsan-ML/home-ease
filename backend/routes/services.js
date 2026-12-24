const express = require("express");
const Service = require("../models/Service");
const City = require("../models/City");
const { protect, allow } = require("../middleware/auth");
const { calculatePrice } = require("../utils/price");

const router = express.Router();

// GET /api/services?city=Lahore&category=Plumbing&search=tap&sort=low
// Returns services with the final price for the chosen city.
router.get("/", async (req, res, next) => {
  try {
    const cityName = req.query.city || "Lahore";
    const city = await City.findOne({ name: cityName });
    if (!city) {
      return res.status(400).json({ message: "Unknown city: " + cityName });
    }

    // Build the filter step by step
    const filter = {};
    if (req.query.category) {
      filter.category = req.query.category;
    }
    if (req.query.search) {
      // escape special characters so users can't break the search pattern
      const text = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: new RegExp(text, "i") },
        { category: new RegExp(text, "i") }
      ];
    }

    // All cities use one factor, so sorting by basePrice = sorting by final price
    let sortOption = { _id: 1 };
    if (req.query.sort === "low") sortOption = { basePrice: 1 };
    if (req.query.sort === "high") sortOption = { basePrice: -1 };

    const services = await Service.find(filter).sort(sortOption);

    const result = services.map(function (s) {
      return {
        _id: s._id,
        name: s.name,
        category: s.category,
        image: s.image,
        basePrice: s.basePrice,
        city: city.name,
        price: calculatePrice(s.basePrice, city.priceFactor)
      };
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
});


// POST /api/services  (admin only) - body: { name, category, basePrice }
router.post("/", protect, allow("admin"), async (req, res, next) => {
  try {
    const { name, category, basePrice } = req.body;
    if (!name || !(Number(basePrice) > 0)) {
      return res.status(400).json({ message: "Enter a name and a price above 0" });
    }
    const service = await Service.create({ name, category, basePrice: Number(basePrice) });
    res.status(201).json(service);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/services/:id  (admin only)
router.delete("/:id", protect, allow("admin"), async (req, res, next) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: "Service not found" });
    res.json({ message: "Service deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
