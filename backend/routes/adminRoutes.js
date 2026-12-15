const router = require("express").Router();
const { requireAuth, requireAdmin } = require("../middleware/auth");
const admin = require("../controllers/adminController");

router.use(requireAuth, requireAdmin);
router.get("/movies", admin.listMovies);
router.post("/movies", admin.createMovie);
router.put("/movies/:id", admin.updateMovie);
router.delete("/movies/:id", admin.deleteMovie);
router.get("/cinemas", admin.listCinemas);
router.post("/cinemas", admin.createCinema);
router.put("/cinemas/:id", admin.updateCinema);
router.delete("/cinemas/:id", admin.deleteCinema);
router.get("/showtimes", admin.listShowtimes);
router.post("/showtimes", admin.createShowtime);
router.put("/showtimes/:id", admin.updateShowtime);
router.delete("/showtimes/:id", admin.deleteShowtime);
module.exports = router;
