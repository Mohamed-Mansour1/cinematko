const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  genre: [{ type: String, trim: true }],
  duration: { type: Number, required: true, min: 1, validate: Number.isInteger },
  language: { type: String, required: true, trim: true },
  ageRating: { type: String, trim: true },
  releaseDate: { type: Date },
  posterUrl: { type: String, trim: true },
  cast: [{ type: String, trim: true }],
  trailerUrl: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model("Movie", movieSchema);
