const Restaurant = require("../models/restaurantModel");
const addRestaurant = async ( req , res ) =>{
    try {
        const ownerId = req.user.id;
        const{
            restaurantName,
            cuisine,
            location,
            openingTime,
            closingTime,
            imageUrl,
            description
        } = req.body;
        if(
            !restaurantName ||
            !cuisine ||
            !location ||
            !openingTime ||
            !closingTime ||
            !description
        ){
            return res.status(400).json ({message:"All fields are required"});
        }

        const existingRestaurant = await Restaurant.findOne( {ownerId});
        if(existingRestaurant){
            return res.status(400).json({ message:"Restaurant already exists for this owner"});
        }

        const restaurant = await Restaurant.create({
            ownerId,
            restaurantName,
            cuisine,
            location,
            openingTime,
            closingTime,
            imageUrl,
            description
        });
        res.status(201).json(restaurant);
    }catch(error){
        return res.status(500).json({message: error.message});
    }
};

const getOwnerRestaurant = async ( req , res ) => {
    try {
        const ownerId = req.user.id;
        const restaurant = await Restaurant.findOne({ownerId});
        res.status(200).json(restaurant);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};

const updateRestaurant = async ( req ,res ) =>{
    try {
        const ownerId = req.user.id;
        const restaurant = await Restaurant.findOneAndUpdate(
            {ownerId},
            req.body,
            {new:true}
        );
        if(!restaurant){
            return res.status(404).json({message:"Restaurant not found"});
        }
        res.status(200).json(restaurant);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
const getAllRestaurants = async ( req , res) => {
    try{
        // Always filter by approved status for public access
        const restaurants = await Restaurant.find({approvalStatus: "approved"});
        console.log(`Found ${restaurants.length} approved restaurants`);
        const sortedRestaurants = restaurants.sort(
            (a,b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        res.status(200).json(sortedRestaurants);
    }catch (error){
        console.error('Error in getAllRestaurants:', error);
        res.status(500).json({message: error.message});
    }
}
const getRestaurantById = async ( req , res) =>{
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if(!restaurant){
            return res.status(404).json({message:"Restaurant not found"});
        }
        res.status(200).json(restaurant)
    }catch(error){
        res.status(500).json({message:error.message});
    }
};
module.exports = { addRestaurant , getOwnerRestaurant, updateRestaurant , getAllRestaurants , getRestaurantById }; 
