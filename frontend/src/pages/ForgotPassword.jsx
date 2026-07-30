import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  forgotPassword,
  verifyOTP,
  resetPassword,
} from "../Services/authService";
import "./Auth.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) return setError("Please enter your email address");

    try {
      setLoading(true);
      const data = await forgotPassword(email);
      setStep(2);
      setMessage(data.message || "OTP has been sent to your email");
    } catch (err) {
      setError(err.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setLoading(true);
      const data = await verifyOTP(email, otp);
      setStep(3);
      setMessage(data.message || "OTP verified successfully");
    } catch (err) {
      setError(err.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match");
    }

    try {
      setLoading(true);
      const data = await resetPassword(email, newPassword);
      setMessage(data.message || "Password reset successfully");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-container">
        <div className="auth-card auth-card--forgot">
          <div className="auth-form-panel">
            <h2>{step === 1 ? "Forgot Password" : step === 2 ? "Verify OTP" : "Reset Password"}</h2>

            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}

            {step === 1 && (
              <form onSubmit={handleSendOTP} className="auth-form">
                <input type="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Email" required />
                <button disabled={loading}>{loading ? "Sending..." : "Send OTP"}</button>
              </form>
            )}

            {step === 2 && (
              <form onSubmit={handleVerifyOTP} className="auth-form">
                <input type="text" value={otp} onChange={(e)=>setOtp(e.target.value)} placeholder="OTP" required />
                <button disabled={loading}>{loading ? "Verifying..." : "Verify OTP"}</button>
              </form>
            )}

            {step === 3 && (
              <form onSubmit={handleResetPassword} className="auth-form">
                <input type="password" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} placeholder="New Password" required />
                <input type="password" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} placeholder="Confirm Password" required />
                <button disabled={loading}>{loading ? "Resetting..." : "Reset Password"}</button>
              </form>
            )}

            <div className="auth-footer-links">
              <span>Remember your password?</span>
              <Link to="/login">Back to Login</Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

export default ForgotPassword;
