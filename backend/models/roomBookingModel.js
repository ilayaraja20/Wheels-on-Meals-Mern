const mongoose = require("mongoose");
const roomBookingSchema = new mongoose.Schema ( {
    userId : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    customerName : {
        type: String ,
        required: true
    },
    customerEmail : {
        type : String ,
        required: true
    },
    customerPhone : {
        type : String ,
        required: true
    },
    restaurantId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Restaurant",
        required : true
    },
    ownerId : {
        type : mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    roomType : {
        type : String,
        required : true,
        enum: ["single","double","suite","deluxe","presidential"]
    },
    checkInDate : {
        type : String ,
        required : true
    },
    checkOutDate : {
        type : String ,
        required : true
    },
    numberofGuests : {
        type : Number,
        required : true,
        min: 1,
        max: 10
    },
    specialRequests : {
         type : String,
         default : ""
    },
    totalAmount : {
        type : Number,
        required : true ,
        min : 0
    },
    status : {
        type : String ,
        enum : ["pending","approved","rejected","cancelled"],
        default:"pending"
    },
    approvedBy : {
        type : mongoose.Schema.Types.ObjectId ,
        ref: "User",
        default : null
    },
    approvedAt : {
        type: Date,
        default : null 
    },
    rejectionReason : {
        type: String,
        default: ""
    },
    paymentStatus : {
        type : String ,
        enum : ["pending","paid","refunded"],
        default:"pending"
    },
    notes : {
        type: String ,
        default: ""
    }
},{ timestamps : true});

roomBookingSchema.index({userId:1,status:1});
roomBookingSchema.index({ownerId:1,status:1});
roomBookingSchema.index({restaurantId:1,status:1});
roomBookingSchema.index({checkInDate:1,checkOutDate:1});

roomBookingSchema.virtual('durationInNights').get( function(){
    const timeDiff = this.checkOutDate.getTime() - this.checkInDate.getTime();
    return Math.ceil(timeDiff/(1000*60*60*24));
});

module.exports = mongoose.model("RoomBooking",roomBookingSchema);