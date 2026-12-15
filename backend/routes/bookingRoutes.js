const router = require("express").Router();
const { requireAuth } = require("../middleware/auth");
const { createBooking, getMyBookings, cancelBooking } = require("../controllers/bookingController");

router.use(requireAuth);
router.post("/", createBooking);
router.get("/my", getMyBookings);
router.patch("/:id/cancel", cancelBooking);
module.exports = router;
