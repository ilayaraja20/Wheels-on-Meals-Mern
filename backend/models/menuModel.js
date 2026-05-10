const mongoose = require("mongoose");
const menuSchema = new mongoose.Schema(
    {
        ownerId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required: true
        },
        name:{
            type:String,
            required:true
        },
        imageUrl : {
            type: String ,
            trim : true,
            default : ""
        },
        category: {
            type:String,
            required:true
        },
        price:{
            type:Number,
            required:true,
        },
        description:{
            type:String,
            required:true
        },
        isAvailable:{
            type:Boolean,
            default:true
        },
    },
    {timestamps: true}
);

module.exports = mongoose.model("Menu",menuSchema);