const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { fail } = require("../middleware/errors");

function userResponse(user) {
  return { _id: user._id, name: user.name, email: user.email, role: user.role };
}
function makeToken(user) {
  return jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "1d" });
}

async function register(req, res) {
  const { name, email, password } = req.body;
  if (typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email.trim()) ||
      typeof password !== "string" || password.length < 6 || Buffer.byteLength(password) > 72) {
    fail(400, "Enter a name, valid email and password of at least 6 characters (maximum 72 bytes).");
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: normalizedEmail })) fail(409, "Email is already registered.");
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashedPassword });
  res.status(201).json({ token: makeToken(user), user: userResponse(user) });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string" || Buffer.byteLength(password) > 72) {
    fail(401, "Incorrect email or password.");
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) fail(401, "Incorrect email or password.");
  res.json({ token: makeToken(user), user: userResponse(user) });
}

function me(req, res) {
  res.json(userResponse(req.user));
}

module.exports = { register, login, me };
