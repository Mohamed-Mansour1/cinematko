const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Showtime = require("../models/Showtime");
const { fail } = require("../middleware/errors");
const { isUpcoming } = require("../utils/showtime");

async function createBooking(req, res) {
  const { showtimeId, seats } = req.body;
  if (!mongoose.isValidObjectId(showtimeId) || !Array.isArray(seats) || !seats.length ||
      seats.length > 10 || seats.some(seat => typeof seat !== "string") ||
      new Set(seats).size !== seats.length) {
    fail(400, "Choose 1–10 different seats and a valid showtime.");
  }

  // A transaction commits both changes together; if either fails, neither is saved.
  const booking = await mongoose.connection.transaction(async session => {
    const showtime = await Showtime.findById(showtimeId).session(session);
    if (!showtime) fail(404, "Showtime not found.");
    if (!isUpcoming(showtime)) fail(400, "This screening has already started.");

    for (const seatNumber of seats) {
      const seat = showtime.seats.find(item => item.seatNumber === seatNumber);
      if (!seat || seat.status !== "available") fail(409, `Seat ${seatNumber} is no longer available.`);
      seat.status = "reserved";
    }
    await showtime.save({ session });
    const [created] = await Booking.create([{
      user: req.user._id,
      showtime: showtime._id,
      seats,
      totalPrice: Math.round(showtime.ticketPrice * seats.length * 100) / 100
    }], { session });
    return created;
  });

  res.status(201).json(booking);
}

async function getMyBookings(req, res) {
  const bookings = await Booking.find({ user: req.user._id })
    .populate({ path: "showtime", populate: { path: "movie cinema" } })
    .sort({ createdAt: -1 });
  res.json(bookings.map(booking => ({
    ...booking.toObject(),
    canCancel: booking.status === "confirmed" && !!booking.showtime && isUpcoming(booking.showtime)
  })));
}

async function cancelBooking(req, res) {
  const booking = await mongoose.connection.transaction(async session => {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id }).session(session);
    if (!booking) fail(404, "Booking not found.");
    if (booking.status !== "confirmed") fail(409, "Booking is already cancelled.");
    const showtime = await Showtime.findById(booking.showtime).session(session);
    if (!showtime || !isUpcoming(showtime)) fail(400, "This booking can no longer be cancelled.");

    for (const seat of showtime.seats) {
      if (booking.seats.includes(seat.seatNumber)) seat.status = "available";
    }
    booking.status = "cancelled";
    await showtime.save({ session });
    await booking.save({ session });
    return booking;
  });

  res.json(booking);
}

module.exports = { createBooking, getMyBookings, cancelBooking };
