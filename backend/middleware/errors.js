function errorHandler(err, req, res, next) {
  if (err.status) return res.status(err.status).json({ message: err.message });
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid ID or value." });
  if (err.code === 11000) return res.status(409).json({ message: "That value already exists." });
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
}

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

module.exports = { errorHandler, fail };
