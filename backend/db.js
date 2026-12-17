const mongoose = require("mongoose");

let connectionPromise;

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing");
  }

  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI)
      .finally(() => {
        connectionPromise = null;
      });
  }

  await connectionPromise;
  console.log("MongoDB connected");
}

module.exports = connectDB;