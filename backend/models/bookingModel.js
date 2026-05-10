const mongoose = require("mongoose");
const bookingSchema = new mongoose.Schema(
    {
        ownerId: {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
        },
        restaurantId : {
            type:mongoose.Schema.Types.ObjectId,
            ref:"Restaurant",
            required: true
        },
        userId : {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            default: null
        },
        customerName: {
            type:String,
            required:true
        },
        guests: {
            type:Number,
            required:true
        },
        date: {
            type:String,
            required:true
        },
        time: {
            type:String,
            required:true
        },
        orderedItems : [
            {
                menuItemId : {
                    type : mongoose.Schema.Types.ObjectId,
                    ref : "Menu",
                    required : true
                },
                name : {
                    type : String ,
                    required: true 
                },
                price :{
                    type : Number,
                    required : true 
                },
                quantity : {
                    type : Number,
                    required : true
                }
            }
        ],
        totalAmount : {
            type : Number ,
            default : 0
        },
        status:{
            type:String,
            default:"Pending"
        },
        foodStatus : {
            type : String ,
            enum : ["Pending" , "Preparing" , "Ready" , "Served"],
            default : "Pending"
        },
    },
    {timestamps: true}
);

module.exports = mongoose.model("Booking",bookingSchema);