const express = require("express");
const router = express.Router();
const {protect} = require("../middleware/authMiddleware");

const{
    createRoomBooking,
    getUserRoomBookings,
    getOwnerRoomBookings,
    approveRoomBooking,
    rejectRoomBooking,
    cancelRoomBooking,
    getRoomBooking
} = require("../controllers/roomBookingController");

router.post("/", (req, res, next) => {
    console.log('POST /api/room-bookings received');
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);
    next();
}, protect, createRoomBooking);
router.get("/user",protect,getUserRoomBookings);
router.get("/owner",protect,getOwnerRoomBookings);
router.get("/:bookingId/",protect,getRoomBooking);
router.put("/:bookingId/approve",protect,approveRoomBooking);
router.put("/:bookingId/reject",protect,rejectRoomBooking);
router.put("/:bookingId/cancel",protect,cancelRoomBooking);
module.exports = router;