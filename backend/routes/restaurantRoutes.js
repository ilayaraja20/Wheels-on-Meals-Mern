const express = require("express");
const router = express.Router();

const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  addRestaurant,
  getOwnerRestaurant,
  updateRestaurant,
  getAllRestaurants,
  getRestaurantById
} = require("../controllers/restaurantController");

router.post("/", protect, authorizeRoles("owner"), addRestaurant);
router.get("/my-restaurant", protect, authorizeRoles("owner"), getOwnerRestaurant);
router.put("/my-restaurant", protect, authorizeRoles("owner"), updateRestaurant);
router.get("/",getAllRestaurants);
router.get("/:id",getRestaurantById);

module.exports = router;
