// Runs against a new, uniquely named temporary database on an Atlas or local replica set.
// It never drops your normal project database.
const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/User");
require("dotenv").config();

test("all five Cinematko use cases against MongoDB", { skip: !process.env.TEST_MONGODB_URI }, async () => {
  process.env.JWT_SECRET = "integration-test-only-secret";
  const app = require("../app");
  const dbName = "cinematko_test_" + Date.now();
  await mongoose.connect(process.env.TEST_MONGODB_URI, { dbName });
  let server;
  try {
    await Promise.all(Object.values(mongoose.models).map(model => model.init()));
    server = await new Promise(resolve => { const s = app.listen(0, "127.0.0.1", () => resolve(s)); });
    const base = "http://127.0.0.1:" + server.address().port + "/api";
    async function request(method, path, status, body, token) {
      const response = await fetch(base + path, {
        method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {})
      });
      const result = await response.json();
      assert.equal(response.status, status, method + " " + path + ": " + JSON.stringify(result));
      return result;
    }

    // UC1: Register, hashed password, login and bad password.
    const fields = { name: "Customer", email: "customer@example.test", password: "pass1234", role: "admin" };
    const customer = await request("POST", "/auth/register", 201, fields);
    assert.equal(customer.user.role, "customer");
    const stored = await User.findById(customer.user._id).select("+password");
    assert.equal(await bcrypt.compare(fields.password, stored.password), true);
    assert.notEqual(stored.password, fields.password);
    assert.equal(customer.user.password, undefined);
    await request("POST", "/auth/register", 409, fields);
    await request("POST", "/auth/login", 401, { email: fields.email, password: "wrong" });
    const login = await request("POST", "/auth/login", 200, { email: fields.email, password: fields.password });
    assert.ok(login.token);
    const token = customer.token;
    const second = await request("POST", "/auth/register", 201, { name: "Second", email: "second@example.test", password: "pass1234" });
    const admin = await request("POST", "/auth/register", 201, { name: "Admin", email: "admin@example.test", password: "pass1234" });
    await User.findByIdAndUpdate(admin.user._id, { role: "admin" });

    // UC4: Admin CRUD with role checks.
    const movieData = { title: "Test film", description: "Test description", genre: ["Drama"], language: "Arabic", duration: 100, cast: ["Demo Actor"], trailerUrl: "https://example.test/trailer" };
    await request("POST", "/admin/movies", 401, movieData);
    await request("POST", "/admin/movies", 403, movieData, token);
    const movie = await request("POST", "/admin/movies", 201, movieData, admin.token);
    assert.deepEqual(movie.cast, ["Demo Actor"]);
    assert.equal(movie.trailerUrl, "https://example.test/trailer");
    await request("POST", "/admin/movies", 400, { ...movieData, trailerUrl: "javascript:alert(1)" }, admin.token);
    await request("PUT", "/admin/movies/" + movie._id, 200, { ...movieData, title: "Updated film" }, admin.token);
    const disposableMovie = await request("POST", "/admin/movies", 201, { ...movieData, title: "Disposable" }, admin.token);
    await request("DELETE", "/admin/movies/" + disposableMovie._id, 200, null, admin.token);
    const cinemaData = { name: "Test cinema", city: "Cairo", address: "Demo", facilities: [] };
    const cinema = await request("POST", "/admin/cinemas", 201, cinemaData, admin.token);
    await request("PUT", "/admin/cinemas/" + cinema._id, 200, { ...cinemaData, address: "Updated" }, admin.token);
    const tempCinema = await request("POST", "/admin/cinemas", 201, { ...cinemaData, name: "Disposable" }, admin.token);
    await request("DELETE", "/admin/cinemas/" + tempCinema._id, 200, null, admin.token);
    const date = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10);
    const schedule = { movie: movie._id, cinema: cinema._id, date, startTime: "18:00", ticketPrice: 120, rows: 2, columns: 3 };
    const show = await request("POST", "/admin/showtimes", 201, schedule, admin.token);
    await request("PUT", "/admin/showtimes/" + show._id, 200, { ...schedule, ticketPrice: 130 }, admin.token);
    const tempShow = await request("POST", "/admin/showtimes", 201, { ...schedule, startTime: "20:00" }, admin.token);
    await request("DELETE", "/admin/showtimes/" + tempShow._id, 200, null, admin.token);
    assert.equal((await request("GET", "/movies", 200)).length, 1);
    assert.equal((await request("GET", "/showtimes?movie=" + movie._id, 200)).length, 1);

    // UC2: two simultaneous customers attempt to reserve the same seat.
    const reserve = t => fetch(base + "/bookings", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + t }, body: JSON.stringify({ showtimeId: show._id, seats: ["A1"], totalPrice: 1 }) });
    const races = await Promise.all([reserve(token), reserve(second.token)]);
    assert.deepEqual(races.map(r => r.status).sort(), [201, 409]);
    const winner = races.findIndex(r => r.status === 201);
    const ownerToken = winner === 0 ? token : second.token;
    const outsiderToken = winner === 0 ? second.token : token;
    const booking = await races[winner].json();
    assert.equal(booking.totalPrice, 130);
    const reservedShow = await request("GET", "/showtimes/" + show._id, 200);
    assert.equal(reservedShow.seats.find(s => s.seatNumber === "A1").status, "reserved");
    await request("DELETE", "/admin/showtimes/" + show._id, 409, null, admin.token);
    await request("DELETE", "/admin/movies/" + movie._id, 409, null, admin.token);

    // UC3: Booking list, owner checks, cancellation and seat release.
    assert.equal((await request("GET", "/bookings/my", 200, null, ownerToken)).length, 1);
    assert.equal((await request("GET", "/bookings/my", 200, null, outsiderToken)).length, 0);
    await request("PATCH", "/bookings/" + booking._id + "/cancel", 404, null, outsiderToken);
    await request("PATCH", "/bookings/" + booking._id + "/cancel", 200, null, ownerToken);
    await request("PATCH", "/bookings/" + booking._id + "/cancel", 409, null, ownerToken);
    const released = await request("GET", "/showtimes/" + show._id, 200);
    assert.equal(released.seats.find(s => s.seatNumber === "A1").status, "available");
    assert.equal((await request("GET", "/bookings/my", 200, null, ownerToken))[0].status, "cancelled");

    // UC5: multiple reviews, average, validation, owner checks and deletion.
    const reviewData = { movieId: movie._id, rating: 5, comment: "Amazing!" };
    await request("POST", "/reviews", 401, reviewData);
    await request("POST", "/reviews", 400, { ...reviewData, rating: 6 }, token);
    const review = await request("POST", "/reviews", 201, reviewData, token);
    const otherReview = await request("POST", "/reviews", 201, { ...reviewData, rating: 3 }, token);
    let reviews = await request("GET", "/reviews/movie/" + movie._id, 200);
    assert.equal(reviews.count, 2); assert.equal(reviews.average, 4);
    const ratedMovie = await request("GET", "/movies/" + movie._id, 200);
    assert.equal(ratedMovie.averageRating, 4); assert.equal(ratedMovie.reviewCount, 2);
    const catalog = await request("GET", "/movies", 200);
    assert.equal(catalog[0].averageRating, 4); assert.equal(catalog[0].reviewCount, 2);
    assert.equal((await request("GET", "/showtimes?cinema=" + cinema._id, 200)).length, 1);
    await request("PUT", "/reviews/" + review._id, 404, { rating: 1, comment: "Unauthorized" }, second.token);
    await request("DELETE", "/reviews/" + review._id, 404, null, second.token);
    await request("PUT", "/reviews/" + review._id, 200, { rating: 4, comment: "Updated" }, token);
    await request("DELETE", "/reviews/" + otherReview._id, 200, null, token);
    reviews = await request("GET", "/reviews/movie/" + movie._id, 200);
    assert.equal(reviews.count, 1); assert.equal(reviews.average, 4);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});
