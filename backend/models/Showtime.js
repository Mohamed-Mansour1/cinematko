const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  seatNumber: { type: String, required: true },
  status: { type: String, enum: ["available", "reserved"], default: "available" }
}, { _id: false });

const showtimeSchema = new mongoose.Schema({
  movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  cinema: { type: mongoose.Schema.Types.ObjectId, ref: "Cinema", required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  ticketPrice: { type: Number, required: true, min: 0 },
  seats: {
    type: [seatSchema],
    validate: {
      validator: seats => seats.length > 0 && seats.length <= 300 &&
        new Set(seats.map(seat => seat.seatNumber)).size === seats.length,
      message: "Showtime needs 1–300 unique seats"
    }
  }
}, { timestamps: true });

module.exports = mongoose.model("Showtime", showtimeSchema);
