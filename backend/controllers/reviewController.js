const Review = require("../models/Review");
const Movie = require("../models/Movie");
const { fail } = require("../middleware/errors");

function validateReview(rating, comment) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 ||
      typeof comment !== "string" || !comment.trim() || comment.trim().length > 1000) {
    fail(400, "Choose 1–5 stars and write a review (1–1000 characters).");
  }
}
async function createReview(req, res) {
  const { movieId, rating, comment } = req.body;
  validateReview(rating, comment);
  if (!movieId || !(await Movie.exists({ _id: movieId }))) fail(404, "Movie not found.");
  const review = await Review.create({ user: req.user._id, movie: movieId, rating, comment });
  res.status(201).json(await review.populate("user", "name"));
}
async function getMovieReviews(req, res) {
  if (!(await Movie.exists({ _id: req.params.movieId }))) fail(404, "Movie not found.");
  const reviews = await Review.find({ movie: req.params.movieId }).populate("user", "name").sort({ createdAt: -1 });
  const average = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : null;
  res.json({ reviews, average, count: reviews.length });
}
async function updateReview(req, res) {
  const { rating, comment } = req.body;
  validateReview(rating, comment);
  const review = await Review.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { rating, comment }, { new: true, runValidators: true }
  ).populate("user", "name");
  if (!review) fail(404, "Review not found.");
  res.json(review);
}
async function deleteReview(req, res) {
  const review = await Review.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!review) fail(404, "Review not found.");
  res.json({ message: "Review deleted." });
}
module.exports = { createReview, getMovieReviews, updateReview, deleteReview };
