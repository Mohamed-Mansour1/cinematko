const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const User = require("./models/User");
const { errorHandler } = require("./middleware/errors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(async (req, res, next) => {
  try {
    await connectDB();
    await User.init();
    next();
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/reviews", require("./routes/reviewRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api", require("./routes/catalogRoutes"));

app.use((req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.use(errorHandler);

module.exports = app;