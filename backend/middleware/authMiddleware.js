const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const asyncHandler = require("express-async-handler");

function verifyToken(token) {
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    return typeof id === "string" && /^[a-f\d]{24}$/i.test(id) ? id : null;
  } catch {
    return null;
  }
}

const protect = asyncHandler(async (req, res, next) => {
  const token = req.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  const id = verifyToken(token);
  req.user = id && await User.findById(id).select("-password");
  if (!req.user) return res.status(401).json({ message: "Please sign in again" });
  next();
});

module.exports = { protect, verifyToken };
