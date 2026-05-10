const User = require('../models/userModel');
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require ("crypto");
const { generateOTP, sendOTPEmail } = require('../services/otpService');
// REGISTER
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || "user"
    });

    const accessToken = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1h" }
    );

    res.status(201).json({
      message: "Registered successfully",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// LOGIN
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password"
      });
    }

    const accessToken = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "1h" }
    );

    res.status(200).json({
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);
    res.status(500).json({
      message: error.message
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    console.log('🔍 Forgot password request for email:', email);
 
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
 
    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
    console.log('👤 User found:', !!user);
 
    if (!user) {
      console.log('❌ No user found with email:', email);
      // For security reasons, don't reveal if email exists or not
      return res.status(200).json({ 
        message: "If an account with that email exists, OTP has been sent." 
      });
    }
 
    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now
    console.log('🔑 Generated OTP:', otp);
 
    // Save OTP to user
    user.otp = otp;
    user.otpExpires = otpExpiry;
    await user.save();
    console.log('💾 OTP saved to user');
 
    // Send OTP email
    try {
      console.log('📧 Sending OTP email...');
      await sendOTPEmail(email, otp);
      console.log('✅ OTP email sent successfully');
    } catch (emailError) {
      console.error('❌ Failed to send OTP email:', emailError);
      // Still return success to user, but log the error
      // This prevents attackers from knowing if email exists or not
    }
 
    res.status(200).json({ 
      message: "OTP has been sent to your email." 
    });
 
  } catch (error) {
    console.error("❌ FORGOT PASSWORD ERROR:", error);
    res.status(500).json({ message: "Failed to process forgot password request" });
  }
};
 
// VERIFY OTP
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
 
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }
 
    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
 
    if (!user) {
      return res.status(400).json({ message: "Invalid email or OTP" });
    }
 
    // Check if OTP matches and is not expired
    if (!user.otp || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
 
    if (user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "OTP has expired" });
    }
 
    // OTP is valid, clear it and allow password reset
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();
 
    res.status(200).json({ 
      message: "OTP verified successfully. You can now reset your password.",
      verified: true
    });
 
  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);
    res.status(500).json({ message: "Failed to verify OTP" });
  }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
 
    if (!email || !newPassword) {
      return res.status(400).json({ message: "Email and new password are required" });
    }
 
    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });
 
    if (!user) {
      return res.status(400).json({ message: "Invalid email" });
    }
 
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
 
    // Update user password
    user.password = hashedPassword;
    await user.save();
 
    res.status(200).json({ 
      message: "Password has been reset successfully" 
    });
 
  } catch (error) {
    console.error("RESET PASSWORD ERROR:", error);
    res.status(500).json({ message: "Failed to reset password" });
  }
};
 
// LOGOUT
const logout = async (req, res) => {
  try {
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    console.error("LOGOUT ERROR:", error);
    res.status(500).json({ message: "Logout failed" });
  }
};

module.exports = { registerUser, loginUser, logout, forgotPassword, verifyOTP, resetPassword };
