const jwt = require("jsonwebtoken");
const User = require("../models/User");

// protect: user must send "Authorization: Bearer <token>". Puts the user in req.user
async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Please login first" });
    }
    const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(id).select("-password");
    if (!user) return res.status(401).json({ message: "User no longer exists" });
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Session expired, please login again" });
  }
}

// allow("admin", "provider"): only these roles can continue
const allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ message: "You are not allowed to do this" });

module.exports = { protect, allow };
