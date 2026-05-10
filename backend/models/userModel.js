const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["user", "owner", "admin"],
    default: "user"
  },
  
  resetPasswordToken: {
    type: String,
    default: undefined
  },
 
  resetPasswordExpires: {
    type: Date,
    default: undefined
  },

  otp: {
    type: String,
    default: undefined
  },

  otpExpires: {
    type: Date,
    default: undefined
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);