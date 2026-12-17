const Cinema = require("../models/Cinema");
const Movie = require("../models/Movie");
const Review = require("../models/Review");
const Showtime = require("../models/Showtime");
const { fail } = require("../middleware/errors");
const { isUpcoming } = require("../utils/showtime");

// A single aggregation supplies true audience scores for the catalog and detail pages.
async function withAudienceRatings(movies) {
  if (!movies.length) return [];
  const summaries = await Review.aggregate([
    { $match: { movie: { $in: movies.map(movie => movie._id) } } },
    { $group: { _id: "$movie", average: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  const byMovie = new Map(summaries.map(summary => [String(summary._id), summary]));
  return movies.map(movie => {
    const summary = byMovie.get(String(movie._id));
    return { ...movie, averageRating: summary?.average ?? null, reviewCount: summary?.count ?? 0 };
  });
}
async function getMovies(req, res) {
  res.json(await withAudienceRatings(await Movie.find().sort({ title: 1 }).lean()));
}
async function getMovie(req, res) {
  const movie = await Movie.findById(req.params.id).lean();
  if (!movie) fail(404, "Movie not found.");
  res.json((await withAudienceRatings([movie]))[0]);
}
async function getCinemas(req, res) {
  res.json(await Cinema.find().sort({ name: 1 }));
}
async function getShowtimes(req, res) {
  const filter = {};
  if (req.query.movie) filter.movie = req.query.movie;
  if (req.query.cinema) filter.cinema = req.query.cinema;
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
