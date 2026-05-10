const Review = require("../models/reviewModel");

const addReview = async ( req ,res ) =>{
    try {
        const { restaurantId , rating , comment , userName } = req.body;
        const userId = req.user.id;
        
        if(!restaurantId || !rating || !comment){
            return res.status(400).json({message:"All fields are requires"});
        }
        const review = await Review.create({
            restaurantId,
            userId,
            userName,
            rating,
            comment
        });
        res.status(200).json(review);
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

const getRestaurantReviews = async ( req, res) =>{
    try {
        const {restaurantId} = req.params;
        const reviews = await Review.find({restaurantId}).sort({createdAt: -1});
        res.status(200).json(reviews);
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

const getUserReviews = async ( req , res ) => {
    try {
        const { userId }= req.params;
        const reviews  = await Review.find({userId}).sort({createdAt : -1});
        res.status(200).json(reviews);
    }catch(error){
        res.status(500).json({message : error.message});
    }
};

const deleteReview = async ( req ,res ) => {
    try {
        const { reviewId } = req.params;
        const userId = req.user.id;
        const review = await Review.findOne( {_id: reviewId , userId});
        if (!review){
            return res.status(404).json({message: "Review not found "});
        }
        await Review.findByIdAndDelete(reviewId);
        res.status(200).json({message:"Review deleted successfully"});
    }catch(error){
        res.status(500).json({message : error.message});
    }
};
module.exports = {addReview,getRestaurantReviews,getUserReviews,deleteReview};