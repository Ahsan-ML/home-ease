const express = require("express");
const City = require("../models/City");

const router = express.Router();

// GET /api/cities  -> all cities (for the dropdown)
router.get("/", async (req, res, next) => {
  try {
    const cities = await City.find().sort({ name: 1 });
    res.json(cities);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
