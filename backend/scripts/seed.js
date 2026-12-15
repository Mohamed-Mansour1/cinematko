// Optional fictional demonstration data. Nothing is hard-coded into React.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../db");
const Cinema = require("../models/Cinema");
const Movie = require("../models/Movie");
const Showtime = require("../models/Showtime");
const { makeSeats } = require("../utils/showtime");

async function main() {
  await connectDB();
  const movies = [
    { title: "Beyond the Nile", description: "An aspiring photographer travels upriver and finds an unexpected story.", genre: ["Adventure", "Drama"], duration: 116, language: "Arabic", ageRating: "PG" },
    { title: "Midnight in Cairo", description: "A late-night radio host follows a mystery through the city.", genre: ["Mystery", "Thriller"], duration: 104, language: "Arabic", ageRating: "13+" },
    { title: "The Last Orbit", description: "A small crew faces a difficult decision aboard a research station.", genre: ["Science Fiction"], duration: 128, language: "English", ageRating: "13+" }
  ];
  const cinemas = [
    { name: "Cinematko Demo Downtown", city: "Cairo", address: "Demonstration branch, Downtown", facilities: ["Dolby sound", "Accessible seating"] },
    { name: "Cinematko Demo Marina", city: "Alexandria", address: "Demonstration branch, Marina", facilities: ["Concessions"] }
  ];
  for (const info of cinemas) await Cinema.findOneAndUpdate({ name: info.name }, { $setOnInsert: info }, { upsert: true });
  for (const info of movies) await Movie.findOneAndUpdate({ title: info.title }, { $setOnInsert: info }, { upsert: true });
  const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
  for (const info of movies) {
    const movie = await Movie.findOne({ title: info.title });
    for (let i = 0; i < cinemas.length; i++) {
      const cinema = await Cinema.findOne({ name: cinemas[i].name });
      const fields = { movie: movie._id, cinema: cinema._id, date: new Date(date), startTime: i === 0 ? "19:00" : "20:30" };
      await Showtime.findOneAndUpdate(fields, { $setOnInsert: { ...fields, ticketPrice: 120 + 25 * i, seats: makeSeats(6, 8) } }, { upsert: true });
    }
  }
  console.log("Demo catalog and upcoming showtimes saved. Existing records were not reset.");
}
main().catch(error => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
