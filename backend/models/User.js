const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, default: "" }, // stored as a bcrypt hash for local accounts
    authProvider: { type: String, enum: ["local", "google"], default: "local" },
    googleId: { type: String, default: "" },
    avatar: { type: String, default: "" },
    role: { type: String, enum: ["customer", "provider", "admin"], default: "customer" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
