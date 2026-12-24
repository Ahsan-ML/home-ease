const express = require("express");
const Message = require("../models/Message");
const { protect, allow } = require("../middleware/auth");

const router = express.Router();

// POST /api/contact  { name, email, message }  (public)
router.post("/", async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !/^\S+@\S+\.\S+$/.test(email || "") || !message) {
      return res.status(400).json({ message: "Please fill in all fields with a valid email" });
    }
    await Message.create({ name, email, message });
    res.status(201).json({ message: "Message sent" });
  } catch (error) {
    next(error);
  }
});

// GET /api/contact  (admin only)
router.get("/", protect, allow("admin"), async (req, res, next) => {
  try {
    res.json(await Message.find().sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
