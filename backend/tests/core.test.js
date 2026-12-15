const test = require("node:test");
const assert = require("node:assert/strict");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const Review = require("../models/Review");
const User = require("../models/User");
const { makeSeats, isUpcoming } = require("../utils/showtime");
const app = require("../app");

test("health endpoint returns the exact required response", async () => {
  const server = await new Promise(resolve => { const s = app.listen(0, "127.0.0.1", () => resolve(s)); });
  try {
    const response = await fetch("http://127.0.0.1:" + server.address().port + "/api/health");
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test("bcrypt verifies the original password but not a wrong one", async () => {
  const password = "test-password";
  const hash = await bcrypt.hash(password, 10);
  assert.notEqual(hash, password);
  assert.equal(await bcrypt.compare(password, hash), true);
  assert.equal(await bcrypt.compare("wrong", hash), false);
});

test("schema rejects invalid review values and permits multiple reviews", () => {
  const user = new mongoose.Types.ObjectId();
  const movie = new mongoose.Types.ObjectId();
  const valid = new Review({ user, movie, rating: 5, comment: " Great! " });
  assert.equal(valid.validateSync(), undefined);
  assert.equal(valid.comment, "Great!");
  for (const rating of [0, 6, 2.5]) assert.ok(new Review({ user, movie, rating, comment: "Test" }).validateSync());
  assert.ok(new Review({ user, movie, rating: 5, comment: "  " }).validateSync());
  assert.ok(!Review.schema.indexes().some(([, options]) => options.unique));
});

test("account defaults to customer and password is excluded by default", () => {
  const user = new User({ name: "Test", email: " TEST@example.com ", password: "hash" });
  assert.equal(user.role, "customer");
  assert.equal(user.email, "test@example.com");
  assert.equal(User.schema.path("password").options.select, false);
});

test("seat layout is unique and times use Cairo time", () => {
  const seats = makeSeats(3, 5);
  assert.equal(seats.length, 15);
  assert.equal(new Set(seats.map(s => s.seatNumber)).size, 15);
  assert.ok(seats.every(s => s.status === "available"));
  assert.equal(isUpcoming({ date: "2026-12-15", startTime: "14:00" }, new Date("2026-12-15T11:30:00Z")), true);
  assert.equal(isUpcoming({ date: "2026-12-15", startTime: "13:00" }, new Date("2026-12-15T11:30:00Z")), false);
});
