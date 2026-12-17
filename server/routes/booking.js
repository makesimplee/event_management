// const express = require("express");
// const router = express.Router();
// const {protect,admin} = require("../middlewares/authMiddleware.js");
// const {bookEvent,sendBookingOTP,getMyBookings,confirmBooking,cancelBooking} = require("../controller/bookingController");

// router.post("/",protect,bookEvent);
// router.post("/send-otp",protect,sendBookingOTP);
// router.get("/my",protect,getMyBookings);
// router.put("/:id/confirm",protect,admin,confirmBooking);
// router.delete("/:id",protect,cancelBooking);


// module.exports = router;


const express = require("express");
const router = express.Router();
const { protect, admin } = require("../middlewares/authMiddleware.js");
const {
    bookEvent,
    sendBookingOTP,
    getMyBookings,
    getAllBookings,
    confirmBooking,
    cancelBooking,
} = require("../controller/bookingController");

// user
router.post("/send-otp", protect, sendBookingOTP);
router.post("/", protect, bookEvent);
router.get("/my", protect, getMyBookings);

router.get("/", protect, admin, getAllBookings);
router.get("/all", protect, admin, getAllBookings);
router.put("/:id/confirm", protect, admin, confirmBooking);

router.delete("/:id", protect, cancelBooking);

module.exports = router;