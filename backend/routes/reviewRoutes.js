const router = require("express").Router();
const { requireAuth } = require("../middleware/auth");
const { createReview, getMovieReviews, updateReview, deleteReview } = require("../controllers/reviewController");

router.get("/movie/:movieId", getMovieReviews);
router.post("/", requireAuth, createReview);
router.put("/:id", requireAuth, updateReview);
router.delete("/:id", requireAuth, deleteReview);
module.exports = router;
