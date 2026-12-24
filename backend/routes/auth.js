const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

const makeToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  avatar: u.avatar || "",
  authProvider: u.authProvider || "local"
});

// POST /api/auth/register  { name, email, password, role }
// Anyone can register as customer or provider. Admins are created only by seed.js
router.post("/register", async (req, res, next) => {
  try {
    const { name, password } = req.body;
    const email = (req.body.email || "").trim().toLowerCase();
    const role = req.body.role === "provider" ? "provider" : "customer";

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "This email is already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role });
    res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login  { email, password }
router.post("/login", async (req, res, next) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email });
    if (user && !user.password && user.authProvider === "google") {
      return res.status(401).json({ message: "This account uses Google Sign-In. Please click Continue with Google." });
    }
    if (!user || !user.password || !(await bcrypt.compare(req.body.password || "", user.password))) {
      return res.status(401).json({ message: "Wrong email or password" });
    }
    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/google  { credential, role } (Google Identity Services ID token)
router.post("/google", async (req, res, next) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(503).json({ message: "Google sign-in is not configured on the server" });
    }
    let email = "";
    let name = "";
    let googleId = "";
    let avatar = "";

    if (req.body.credential) {
      const verifyRes = await fetch(
        "https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(req.body.credential)
      );
      if (!verifyRes.ok) {
        return res.status(401).json({ message: "Invalid Google token" });
      }
      const info = await verifyRes.json();
      if (info.email_verified !== "true") {
        return res.status(401).json({ message: "Google email is not verified" });
      }
      if (info.aud !== clientId) {
        return res.status(401).json({ message: "Google client ID mismatch" });
      }
      if (!info.sub || !info.email) {
        return res.status(401).json({ message: "Google token is missing required account details" });
      }
      email = (info.email || "").trim().toLowerCase();
      name = info.name || email.split("@")[0];
      googleId = info.sub || "";
      avatar = info.picture || "";
    } else return res.status(400).json({ message: "A verified Google credential token is required" });

    let user = await User.findOne({ email });
    if (!user) {
      const role = req.body.role === "provider" ? "provider" : "customer";
      user = await User.create({
        name,
        email,
        role,
        authProvider: "google",
        googleId,
        avatar
      });
    } else {
      if (user.authProvider === "google" && user.googleId && user.googleId !== googleId) {
        return res.status(409).json({ message: "This email is linked to a different Google account" });
      }
      let dirty = false;
      if (!user.googleId && googleId) {
        user.googleId = googleId;
        dirty = true;
      }
      if (!user.avatar && avatar) {
        user.avatar = avatar;
        dirty = true;
      }
      if (dirty) await user.save();
    }

    res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me  -> the logged-in user (the React app uses this on page load)
router.get("/me", protect, (req, res) => res.json(publicUser(req.user)));

module.exports = router;
