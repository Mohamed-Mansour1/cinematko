// Non-destructive demonstration seed. Run again whenever you need new screenings.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../db");
const Cinema = require("../models/Cinema");
const Movie = require("../models/Movie");
const Showtime = require("../models/Showtime");
const { movies, cinemas, makeDemoShowtimeOps } = require("./demoCatalog");

async function main() {
  await connectDB();
  // Only insert missing records. Add demo cast to old demo films only if absent.
  for (const info of cinemas) await Cinema.findOneAndUpdate({ name: info.name }, { $setOnInsert: info }, { upsert: true });
  for (const info of movies) {
    await Movie.findOneAndUpdate({ title: info.title }, { $setOnInsert: info }, { upsert: true });
    await Movie.updateOne({ title: info.title, cast: { $exists: false } }, { $set: { cast: info.cast } });
  }
  const [storedMovies, storedCinemas] = await Promise.all([
    Movie.find({ title: { $in: movies.map(m => m.title) } }),
    Cinema.find({ name: { $in: cinemas.map(c => c.name) } })
  ]);
  const ops = makeDemoShowtimeOps(storedMovies, storedCinemas);
  // Existing seat reservations, prices, IDs and booking history are never overwritten.
  const result = ops.length ? await Showtime.bulkWrite(ops) : { upsertedCount: 0 };
  console.log(`Demo catalog ready: ${storedMovies.length} films, ${storedCinemas.length} venues. ${result.upsertedCount} new upcoming showtimes added. Existing records were not reset.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
