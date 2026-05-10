const express = require("express");
const router = express.Router();

const {protect,authorizeRoles} = require ("../middleware/authMiddleware");
const {addBooking,getBookings,addUserBooking, cancelBooking ,updateBookingStatus, updateFoodStatus, getUserBooking} = require("../controllers/bookingcontroller");

router.post("/", protect,authorizeRoles("owner"),addBooking);
router.post("/user",protect, addUserBooking);
router.get("/user",protect,authorizeRoles("user"),getUserBooking);
router.get("/user/:userId",protect,getUserBooking);
router.put("/:id/cancel",protect,cancelBooking);
router.get("/:ownerId",protect,authorizeRoles("owner"), getBookings);
router.put("/:id/status",protect,authorizeRoles("owner"),updateBookingStatus);
router.put("/:id/food-status",protect,authorizeRoles("owner"),updateFoodStatus);
module.exports = router;