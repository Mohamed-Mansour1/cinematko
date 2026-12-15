const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  movie: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
  comment: { type: String, required: true, trim: true, maxlength: 1000 }
}, { timestamps: true });

// Not unique: a customer may review the same movie multiple times.
reviewSchema.index({ movie: 1, createdAt: -1 });

module.exports = mongoose.model("Review", reviewSchema);
