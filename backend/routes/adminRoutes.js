const express = require("express");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getPendingRestaurants,
  getApprovedRestaurants,
  getRejectedRestaurants,
  approveRestaurant,
  rejectRestaurant,
  getAdminOverview,
  getAdminRecentActivity,
  getAdminAlerts,
  getAdminTableBookings,
  getAdminRoomBookings,
  getAdminReviews,
  deleteReviewAsAdmin
} = require("../controllers/adminController");

router.get("/restaurants/pending", protect, authorizeRoles("admin"), getPendingRestaurants);
router.get("/restaurants/approved", protect, authorizeRoles("admin"), getApprovedRestaurants);
router.get("/restaurants/rejected", protect, authorizeRoles("admin"), getRejectedRestaurants);
router.put("/restaurants/:restaurantId/approve", protect, authorizeRoles("admin"), approveRestaurant);
router.put("/restaurants/:restaurantId/reject", protect, authorizeRoles("admin"), rejectRestaurant);
router.get("/overview", protect, authorizeRoles("admin"), getAdminOverview);
router.get("/activity", protect, authorizeRoles("admin"), getAdminRecentActivity);
router.get("/alerts", protect, authorizeRoles("admin"), getAdminAlerts);
router.get("/bookings/table", protect, authorizeRoles("admin"), getAdminTableBookings);
router.get("/bookings/room", protect, authorizeRoles("admin"), getAdminRoomBookings);
router.get("/reviews", protect, authorizeRoles("admin"), getAdminReviews);
router.delete("/reviews/:reviewId", protect, authorizeRoles("admin"), deleteReviewAsAdmin);
module.exports = router;

