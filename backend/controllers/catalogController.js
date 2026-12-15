const Cinema = require("../models/Cinema");
const Movie = require("../models/Movie");
const Showtime = require("../models/Showtime");
const { fail } = require("../middleware/errors");
const { isUpcoming } = require("../utils/showtime");

async function getMovies(req, res) {
  res.json(await Movie.find().sort({ title: 1 }));
}
async function getMovie(req, res) {
  const movie = await Movie.findById(req.params.id);
  if (!movie) fail(404, "Movie not found.");
  res.json(movie);
}
async function getCinemas(req, res) {
  res.json(await Cinema.find().sort({ name: 1 }));
}
async function getShowtimes(req, res) {
  const filter = req.query.movie ? { movie: req.query.movie } : {};
  const showtimes = await Showtime.find(filter).populate("movie cinema").sort({ date: 1, startTime: 1 });
  res.json(showtimes.filter(isUpcomingSafe));
}
function isUpcomingSafe(showtime) {
  return showtime.movie && showtime.cinema && isUpcoming(showtime);
}
async function getShowtime(req, res) {
  const showtime = await Showtime.findById(req.params.id).populate("movie cinema");
  if (!showtime) fail(404, "Showtime not found.");
  res.json(showtime);
}
module.exports = { getMovies, getMovie, getCinemas, getShowtimes, getShowtime };
