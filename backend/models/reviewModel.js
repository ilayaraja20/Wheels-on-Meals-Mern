const mongoose = require("mongoose");
const reviewSchema = new mongoose.Schema(
    {
        restaurantId : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Restaurant",
            required : true
        },
        userId: {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            require : true
        },
        userName : {
            type : String,
            required : true
        },
        rating : {
            type: String,
            required : true
        },
        comment : {
            type : String,
            required : true
        }
    },
    {timestamps:true}
);
module.exports = mongoose.model("Review",reviewSchema);