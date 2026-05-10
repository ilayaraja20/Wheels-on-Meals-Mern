const mongoose = require("mongoose");
const restaurantSchema = new mongoose.Schema(
    {
        ownerId: {
            type:mongoose.Schema.Types.ObjectId,
            ref: "User",
            required : true
        },
        restaurantName: {
            type : String,
            required: true
        },
        cuisine: {
            type: String,
            required: true 

        },
        location : {
            type: String,
            required: true
        },
        openingTime: {
            type : String ,
            required : true 
        },
        closingTime: {
            type : String,
            required : true
        },
        imageUrl: {
            type: String,
            trim: true,
            default: ""
        },
        description : {
            type :String ,
            required : true
        },
        approvalStatus: {
            type: String,
            enum: ["pending","approved","rejected"],
            default: "pending"
        },
         approvedBy : {
           type: mongoose.Schema.Types.ObjectId,
           ref: "User",
           default : null
        },
        approvedAt : {
            type: Date,
            default: null
        },
        rejectedReason : {
            type: String,
            default: null
        }
    },
    {timestamps:true}
);
module.exports = mongoose.model("Restaurant",restaurantSchema);
