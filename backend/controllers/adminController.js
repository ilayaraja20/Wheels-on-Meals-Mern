const Restaurant = require("../models/restaurantModel");
const Booking = require("../models/bookingModel");
const RoomBooking = require("../models/roomBookingModel");
const Review = require("../models/reviewModel");
const User = require("../models/userModel");

const getPendingRestaurants = async (req, res) => {
    try {
        const PendingRestaurants = await Restaurant.find({approvalStatus: "pending"})
        .populate("ownerId", "name email")
        .sort({createdAt: -1});
        res.status(200).json(PendingRestaurants);
    } catch(error) {
        res.status(500).json({message: error.message});
    }
};

const approveRestaurant = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        const adminId = req.user.id;
        const restaurant = await Restaurant.findById(restaurantId);
        if(!restaurant){
            return res.status(404).json({message: "Restaurant not found "});
        }
        restaurant.approvalStatus = "approved";
        restaurant.approvedBy = adminId;
        restaurant.approvedAt = new Date();
        restaurant.rejectedReason = null ;
        await restaurant.save();
        res.status(200).json({message: "Restaurant approved successfully", restaurant});    
    } catch (error){
        res.status(500).json({message: error.message});
    }
};

const rejectRestaurant = async ( req , res) =>{
    try {
        const { restaurantId } = req.params;
        const { rejectedReason, reason } = req.body;
        const finalReason = (rejectedReason || reason || "").trim();

        if(!finalReason)
        {
            return res.status(400).json({message:"Rejection reason is required"});
        }
        const restaurant = await Restaurant.findById(restaurantId);
        if(!restaurant){
            return res.status(404).json({message : "Restaurant not found "});
        }
        restaurant.approvalStatus = "rejected";
        restaurant.approvedBy = null ;
        restaurant.approvedAt = null ;
        restaurant.rejectedReason = finalReason;
        await restaurant.save();
        res.status(200).json({message: "Restaurant rejected", restaurant});
    }catch(error){
        res.status(500).json({message : error.message});
    }
};

const getApprovedRestaurants = async (req, res) => {
    try {
        const approvedRestaurants = await Restaurant.find({approvalStatus: "approved"})
        .populate("ownerId", "name email")
        .sort({approvedAt: -1});
        res.status(200).json(approvedRestaurants);
    } catch (error) {
        res.status(500).json({message: error.message});
    }
};

const getRejectedRestaurants = async (req, res) => {
    try {
        const rejectedRestaurants = await Restaurant.find({approvalStatus: "rejected"})
        .populate("ownerId", "name email")
        .sort({approvedAt: -1});
        res.status(200).json(rejectedRestaurants);
    } catch (error) {
        res.status(500).json({message: error.message});
    }
};

const getAdminOverview = async (req, res) => {
    try {
        const [
            totalRestaurants,
            pendingRestaurants,
            approvedRestaurants,
            rejectedRestaurants,
            totalTableBookings,
            pendingTableBookings,
            confirmedTableBookings,
            cancelledTableBookings,
            readyPreOrders,
            servedPreOrders,
            totalRoomBookings,
            pendingRoomBookings,
            approvedRoomBookings,
            rejectedRoomBookings,
            cancelledRoomBookings,
            totalReviews,
            reviewStats,
            tableRevenueStats,
            roomRevenueStats,
            totalUsers,
            totalOwners
        ] = await Promise.all([
            Restaurant.countDocuments({}),
            Restaurant.countDocuments({ approvalStatus: "pending" }),
            Restaurant.countDocuments({ approvalStatus: "approved" }),
            Restaurant.countDocuments({ approvalStatus: "rejected" }),
            Booking.countDocuments({}),
            Booking.countDocuments({ status: "Pending" }),
            Booking.countDocuments({ status: { $in: ["Confirmed", "Completed"] } }),
            Booking.countDocuments({ status: "Cancelled" }),
            Booking.countDocuments({ foodStatus: "Ready" }),
            Booking.countDocuments({ foodStatus: "Served" }),
            RoomBooking.countDocuments({}),
            RoomBooking.countDocuments({ status: "pending" }),
            RoomBooking.countDocuments({ status: "approved" }),
            RoomBooking.countDocuments({ status: "rejected" }),
            RoomBooking.countDocuments({ status: "cancelled" }),
            Review.countDocuments({}),
            Review.aggregate([
                {
                    $group: {
                        _id: null,
                        avgRating: { $avg: { $toDouble: "$rating" } }
                    }
                }
            ]),
            Booking.aggregate([
                {
                    $match: {
                        status: { $ne: "Cancelled" }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$totalAmount" }
                    }
                }
            ]),
            RoomBooking.aggregate([
                {
                    $match: {
                        status: { $in: ["approved", "pending"] }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: "$totalAmount" }
                    }
                }
            ]),
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "owner" })
        ]);

        const averageRating = reviewStats.length ? Number(reviewStats[0].avgRating.toFixed(1)) : 0;
        const tableRevenue = tableRevenueStats.length ? tableRevenueStats[0].total : 0;
        const roomRevenue = roomRevenueStats.length ? roomRevenueStats[0].total : 0;

        res.status(200).json({
            restaurants: {
                total: totalRestaurants,
                pending: pendingRestaurants,
                approved: approvedRestaurants,
                rejected: rejectedRestaurants
            },
            tableBookings: {
                total: totalTableBookings,
                pending: pendingTableBookings,
                confirmed: confirmedTableBookings,
                cancelled: cancelledTableBookings,
                readyPreOrders,
                servedPreOrders
            },
            roomBookings: {
                total: totalRoomBookings,
                pending: pendingRoomBookings,
                approved: approvedRoomBookings,
                rejected: rejectedRoomBookings,
                cancelled: cancelledRoomBookings
            },
            reviews: {
                total: totalReviews,
                averageRating
            },
            users: {
                users: totalUsers,
                owners: totalOwners
            },
            revenue: {
                table: tableRevenue,
                room: roomRevenue,
                total: tableRevenue + roomRevenue
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAdminRecentActivity = async (req, res) => {
    try {
        const [restaurants, bookings, roomBookings, reviews] = await Promise.all([
            Restaurant.find({})
                .populate("ownerId", "name email")
                .sort({ updatedAt: -1 })
                .limit(12),
            Booking.find({})
                .populate("restaurantId", "restaurantName")
                .populate("userId", "name")
                .sort({ createdAt: -1 })
                .limit(12),
            RoomBooking.find({})
                .populate("restaurantId", "restaurantName")
                .populate("userId", "name")
                .sort({ createdAt: -1 })
                .limit(12),
            Review.find({})
                .populate("restaurantId", "restaurantName")
                .sort({ createdAt: -1 })
                .limit(12)
        ]);

        const restaurantEvents = restaurants.map((restaurant) => ({
            type: "restaurant",
            title: `Restaurant ${restaurant.approvalStatus}`,
            description: `${restaurant.restaurantName} (${restaurant.ownerId?.name || "Owner"})`,
            timestamp: restaurant.updatedAt,
            meta: { id: restaurant._id, status: restaurant.approvalStatus }
        }));

        const bookingEvents = bookings.map((booking) => ({
            type: "table-booking",
            title: `Table booking ${String(booking.status || "pending").toLowerCase()}`,
            description: `${booking.customerName} - ${booking.restaurantId?.restaurantName || "Restaurant"}`,
            timestamp: booking.createdAt,
            meta: { id: booking._id, status: booking.status, foodStatus: booking.foodStatus }
        }));

        const roomBookingEvents = roomBookings.map((booking) => ({
            type: "room-booking",
            title: `Room booking ${String(booking.status || "pending").toLowerCase()}`,
            description: `${booking.customerName} - ${booking.restaurantId?.restaurantName || "Restaurant"}`,
            timestamp: booking.createdAt,
            meta: { id: booking._id, status: booking.status }
        }));

        const reviewEvents = reviews.map((review) => ({
            type: "review",
            title: `New review (${review.rating}/5)`,
            description: `${review.userName} on ${review.restaurantId?.restaurantName || "Restaurant"}`,
            timestamp: review.createdAt,
            meta: { id: review._id, rating: review.rating }
        }));

        const activity = [...restaurantEvents, ...bookingEvents, ...roomBookingEvents, ...reviewEvents]
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 25);

        res.status(200).json(activity);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAdminAlerts = async (req, res) => {
    try {
        const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

        const [stalePendingRestaurants, cancelledBookingsByOwner, lowRatingBuckets] = await Promise.all([
            Restaurant.find({
                approvalStatus: "pending",
                createdAt: { $lt: fortyEightHoursAgo }
            })
                .populate("ownerId", "name email")
                .sort({ createdAt: 1 })
                .limit(10),
            Booking.aggregate([
                { $match: { status: "Cancelled" } },
                {
                    $group: {
                        _id: "$ownerId",
                        cancelledCount: { $sum: 1 }
                    }
                },
                { $match: { cancelledCount: { $gte: 3 } } },
                { $sort: { cancelledCount: -1 } },
                { $limit: 10 }
            ]),
            Review.aggregate([
                {
                    $group: {
                        _id: "$restaurantId",
                        avgRating: { $avg: { $toDouble: "$rating" } },
                        reviewCount: { $sum: 1 }
                    }
                },
                {
                    $match: {
                        avgRating: { $lt: 3 },
                        reviewCount: { $gte: 2 }
                    }
                },
                { $sort: { avgRating: 1 } },
                { $limit: 10 }
            ])
        ]);

        const ownerIds = cancelledBookingsByOwner.map((item) => item._id);
        const lowRatedRestaurantIds = lowRatingBuckets.map((item) => item._id);

        const [owners, lowRatedRestaurantDocs] = await Promise.all([
            User.find({ _id: { $in: ownerIds } }).select("name email"),
            Restaurant.find({ _id: { $in: lowRatedRestaurantIds } }).select("restaurantName ownerId")
        ]);

        const ownerMap = new Map(owners.map((owner) => [String(owner._id), owner]));
        const restaurantMap = new Map(lowRatedRestaurantDocs.map((restaurant) => [String(restaurant._id), restaurant]));

        const highCancellationOwners = cancelledBookingsByOwner.map((item) => {
            const owner = ownerMap.get(String(item._id));
            return {
                ownerId: item._id,
                ownerName: owner?.name || "Owner",
                ownerEmail: owner?.email || "",
                cancelledCount: item.cancelledCount
            };
        });

        const lowRatedRestaurants = lowRatingBuckets.map((item) => {
            const restaurant = restaurantMap.get(String(item._id));
            return {
                restaurantId: item._id,
                restaurantName: restaurant?.restaurantName || "Restaurant",
                avgRating: Number(item.avgRating.toFixed(1)),
                reviewCount: item.reviewCount
            };
        });

        res.status(200).json({
            stalePendingRestaurants,
            highCancellationOwners,
            lowRatedRestaurants
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAdminTableBookings = async (req, res) => {
    try {
        const { status, limit = 100 } = req.query;
        const query = {};
        if (status) {
            query.status = status;
        }

        const bookings = await Booking.find(query)
            .populate("restaurantId", "restaurantName")
            .populate("ownerId", "name email")
            .populate("userId", "name email")
            .sort({ createdAt: -1 })
            .limit(Number(limit));

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAdminRoomBookings = async (req, res) => {
    try {
        const { status, limit = 100 } = req.query;
        const query = {};
        if (status) {
            query.status = status;
        }

        const bookings = await RoomBooking.find(query)
            .populate("restaurantId", "restaurantName")
            .populate("ownerId", "name email")
            .populate("userId", "name email")
            .sort({ createdAt: -1 })
            .limit(Number(limit));

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAdminReviews = async (req, res) => {
    try {
        const { limit = 100 } = req.query;
        const reviews = await Review.find({})
            .populate("restaurantId", "restaurantName")
            .populate("userId", "name email")
            .sort({ createdAt: -1 })
            .limit(Number(limit));

        res.status(200).json(reviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteReviewAsAdmin = async (req, res) => {
    try {
        const { reviewId } = req.params;
        const deletedReview = await Review.findByIdAndDelete(reviewId);

        if (!deletedReview) {
            return res.status(404).json({ message: "Review not found" });
        }

        res.status(200).json({ message: "Review removed successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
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
};
