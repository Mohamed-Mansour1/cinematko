const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const Review = require("../models/Review");
const Cinema = require("../models/Cinema");
const { getMovies, getMovie } = require("../controllers/catalogController");
const { movies, cinemas, makeDemoShowtimeOps } = require("../scripts/demoCatalog");
const { isUpcoming } = require("../utils/showtime");

test("demo seeding supplies 8 films and only insert-only future screenings", () => {
  const filmRecords = movies.map((movie, id) => ({...movie, _id: "film" + id}));
  const venueRecords = cinemas.map((cinema, id) => ({...cinema, _id: "venue" + id}));
  const now = new Date("2026-12-17T19:00:00Z");
  const ops = makeDemoShowtimeOps(filmRecords, venueRecords, now);
  assert.equal(movies.length, 8);
  assert.equal(cinemas.length, 2);
  assert.equal(new Set(ops.map(op => JSON.stringify(op.updateOne.filter))).size, ops.length);
  assert.equal(ops.length >= 96 && ops.length <= 112, true);
  for (const {updateOne: op} of ops) {
    assert.equal(isUpcoming(op.filter, now), true);
    assert.deepEqual(Object.keys(op.update), ["$setOnInsert"]);
    assert.equal(op.upsert, true);
    assert.equal(op.update.$setOnInsert.seats.length, 80);
    assert.equal(op.update.$setOnInsert.seats.every(s => s.status === "available"), true);
  }
  assert.deepEqual(makeDemoShowtimeOps(filmRecords, venueRecords, now), ops);
});

test("catalog returns calculated audience averages and null for films without reviews", async t => {
  const first = new mongoose.Types.ObjectId();
  const second = new mongoose.Types.ObjectId();
  const records = [{ _id: first, title: "Rated" }, { _id: second, title: "Unrated" }];
  t.mock.method(Movie, "find", () => ({ sort: () => ({ lean: async () => records }) }));
  t.mock.method(Movie, "findById", () => ({ lean: async () => records[0] }));
  t.mock.method(Review, "aggregate", async pipeline => {
    assert.equal(pipeline[1].$group.average.$avg, "$rating");
    assert.equal(pipeline[0].$match.movie.$in.includes(first), true);
    return [{ _id: first, average: 4.5, count: 2 }];
  });
  let result;
  await getMovies({}, { json(value) { result = value; } });
  assert.equal(result[0].averageRating, 4.5);
  assert.equal(result[0].reviewCount, 2);
  assert.equal(result[1].averageRating, null);
  assert.equal(result[1].reviewCount, 0);
  await getMovie({ params: { id: first } }, { json(value) { result = value; } });
  assert.equal(result.averageRating, 4.5);
});

test("movie and cinema accept optional cast, trailer and image metadata", async () => {
  const movie = new Movie({...movies[0], trailerUrl: "https://example.test/trailer"});
  await movie.validate();
  assert.equal(movie.cast.length, 2);
  const cinema = new Cinema({...cinemas[0], imageUrl: "https://example.test/cinema.jpg"});
  await cinema.validate();
  assert.ok(cinema.imageUrl);
});
