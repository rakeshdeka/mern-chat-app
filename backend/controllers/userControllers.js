const asyncHandler = require("express-async-handler");
const User = require("../models/userModel");
const generateToken = require("../config/generateToken");

const escapePattern = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const readEmail = (email) => typeof email === "string" ? email.trim().toLowerCase() : "";
const findByEmail = (email) => User.findOne({ email: new RegExp(`^${escapePattern(email)}$`, "i") });

function session(user) {
  const { _id, name, email, pic } = user;
  return { _id, name, email, pic, token: generateToken(_id) };
}

const registerUser = asyncHandler(async (req, res) => {
  const { name, password, pic } = req.body;
  const email = readEmail(req.body.email);
  if (typeof name !== "string" || !name.trim() || !/^\S+@[^\s@]+\.\S+$/.test(email) ||
      typeof password !== "string" || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ message: "Enter a name, a valid email, and a password of at most 72 bytes" });
  }
  if (await findByEmail(email)) return res.status(409).json({ message: "That email is already registered" });
  const avatar = typeof pic === "string" && /^data:image\/(?:jpeg|png|webp);base64,[\w+/]+=*$/.test(pic) ? pic : undefined;
  const user = await User.create({ name: name.trim(), email, password, pic: avatar });
  res.status(201).json(session(user));
});

const authUser = asyncHandler(async (req, res) => {
  const email = readEmail(req.body.email);
  const { password } = req.body;
  const user = email && typeof password === "string" && await findByEmail(email);
  if (!user || !await user.matchPassword(password)) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  res.json(session(user));
});

const allUsers = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  if (!search) return res.json([]);
  const pattern = new RegExp(escapePattern(search), "i");
  const users = await User.find({
    _id: { $ne: req.user._id }, $or: [{ name: pattern }, { email: pattern }],
  }).select("name email pic").sort("name").limit(30);
  res.json(users);
});

module.exports = { registerUser, authUser, allUsers };
