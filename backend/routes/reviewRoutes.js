const express = require("express");
const router = express.Router();
const {protect} = require("../middleware/authMiddleware");
const {addReview,getRestaurantReviews, getUserReviews, deleteReview} = require("../controllers/reviewController");

router.post("/",protect,addReview);
router.get("/user/:userId",protect,getUserReviews);
router.get("/:restaurantId",getRestaurantReviews);
router.delete("/:reviewId",protect,deleteReview);
module.exports = router;
