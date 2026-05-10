const express = require('express');
const router = express.Router();

const { registerUser, loginUser, forgotPassword, verifyOTP, resetPassword, logout } = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);
module.exports = router;