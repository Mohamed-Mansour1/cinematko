const router = require("express").Router();
const { getMovies, getMovie, getCinemas, getShowtimes, getShowtime } = require("../controllers/catalogController");

router.get("/movies", getMovies);
router.get("/movies/:id", getMovie);
router.get("/cinemas", getCinemas);
router.get("/showtimes", getShowtimes);
router.get("/showtimes/:id", getShowtime);
module.exports = router;
