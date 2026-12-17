const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const Cinema = require("../models/Cinema");
const Showtime = require("../models/Showtime");
const Booking = require("../models/Booking");
const Review = require("../models/Review");
const { fail } = require("../middleware/errors");
const { makeSeats, isUpcoming } = require("../utils/showtime");

function optionalWebUrl(value, label) {
  if (value === undefined || value === null || value === "") return value;
  if (typeof value !== "string") fail(400, label + " must be a URL.");
  try {
    const parsed = new URL(value);
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) throw new Error();
    return parsed.href;
  } catch {
    fail(400, label + " must be a valid http:// or https:// URL.");
  }
}
function movieFields(body) {
  const { title, description, genre, duration, language, ageRating, releaseDate, posterUrl, cast, trailerUrl } = body;
  return { title, description, genre, duration, language, ageRating, releaseDate: releaseDate || null,
    posterUrl: optionalWebUrl(posterUrl, "Poster URL"), cast, trailerUrl: optionalWebUrl(trailerUrl, "Trailer URL") };
}
function cinemaFields(body) {
  const { name, city, address, facilities, imageUrl } = body;
  return { name, city, address, facilities, imageUrl: optionalWebUrl(imageUrl, "Cinema image URL") };
}

async function listMovies(req, res) {
  res.json(await Movie.find().sort({ title: 1 }));
}
async function createMovie(req, res) {
  res.status(201).json(await Movie.create(movieFields(req.body)));
}
async function updateMovie(req, res) {
  const movie = await Movie.findByIdAndUpdate(req.params.id, movieFields(req.body), { new: true, runValidators: true });
  if (!movie) fail(404, "Movie not found.");
  res.json(movie);
}
async function deleteMovie(req, res) {
  if (await Showtime.exists({ movie: req.params.id }) || await Review.exists({ movie: req.params.id })) {
    fail(409, "Remove associated showtimes and reviews before deleting this movie.");
  }
  if (!(await Movie.findByIdAndDelete(req.params.id))) fail(404, "Movie not found.");
  res.json({ message: "Movie deleted." });
}

async function listCinemas(req, res) {
  res.json(await Cinema.find().sort({ name: 1 }));
}
async function createCinema(req, res) {
  res.status(201).json(await Cinema.create(cinemaFields(req.body)));
}
async function updateCinema(req, res) {
  const cinema = await Cinema.findByIdAndUpdate(req.params.id, cinemaFields(req.body), { new: true, runValidators: true });
  if (!cinema) fail(404, "Cinema not found.");
  res.json(cinema);
}
async function deleteCinema(req, res) {
  if (await Showtime.exists({ cinema: req.params.id })) fail(409, "Remove associated showtimes first.");
  if (!(await Cinema.findByIdAndDelete(req.params.id))) fail(404, "Cinema not found.");
  res.json({ message: "Cinema deleted." });
}

async function showtimeFields(body) {
  const { movie, cinema, date, startTime, ticketPrice, rows, columns } = body;
  if (!mongoose.isValidObjectId(movie) || !mongoose.isValidObjectId(cinema) ||
      !(await Movie.exists({ _id: movie })) || !(await Cinema.exists({ _id: cinema }))) {
    fail(400, "Select an existing movie and cinema.");
  }
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date ||
      typeof startTime !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
    fail(400, "Enter a valid screening date and time.");
  }
  if (!Number.isFinite(ticketPrice) || ticketPrice < 0 ||
      !Number.isInteger(rows) || rows < 1 || rows > 15 ||
      !Number.isInteger(columns) || columns < 1 || columns > 20) {
    fail(400, "Enter a nonnegative ticket price, 1–15 rows and 1–20 seats per row.");
  }
  const fields = { movie, cinema, date, startTime, ticketPrice, seats: makeSeats(rows, columns) };
  if (!isUpcoming(fields)) fail(400, "Choose a future screening.");
  return fields;
}
async function listShowtimes(req, res) {
  res.json(await Showtime.find().populate("movie cinema").sort({ date: 1, startTime: 1 }));
}
async function createShowtime(req, res) {
  res.status(201).json(await Showtime.create(await showtimeFields(req.body)));
}
async function updateShowtime(req, res) {
  const fields = await showtimeFields(req.body);
  const updated = await mongoose.connection.transaction(async session => {
    const showtime = await Showtime.findById(req.params.id).session(session);
    if (!showtime) fail(404, "Showtime not found.");
    if (await Booking.exists({ showtime: showtime._id }).session(session)) {
      fail(409, "A screening with booking history cannot be changed.");
    }
    showtime.set(fields);
    return showtime.save({ session });
  });
  res.json(updated);
}
async function deleteShowtime(req, res) {
  await mongoose.connection.transaction(async session => {
    const showtime = await Showtime.findById(req.params.id).session(session);
    if (!showtime) fail(404, "Showtime not found.");
    if (await Booking.exists({ showtime: showtime._id }).session(session)) {
      fail(409, "A screening with booking history cannot be deleted.");
    }
    await showtime.deleteOne({ session });
  });
  res.json({ message: "Showtime deleted." });
}

module.exports = {
  listMovies, createMovie, updateMovie, deleteMovie,
  listCinemas, createCinema, updateCinema, deleteCinema,
  listShowtimes, createShowtime, updateShowtime, deleteShowtime
};
