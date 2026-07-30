import { useState, useEffect } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { resetPasswordWithToken } from "../Services/authService";
import "./Auth.css";

function ResetPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isTokenValid, setIsTokenValid] = useState(true);

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setError("Invalid reset link. Please request a new password reset.");
      setIsTokenValid(false);
    } else {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!newPassword || !confirmPassword)
      return setError("Please fill all fields");
    if (newPassword.length < 6)
      return setError("Password must be at least 6 characters long");
    if (newPassword !== confirmPassword)
      return setError("Passwords do not match");

    try {
      setLoading(true);
      const data = await resetPasswordWithToken(token, newPassword);
      setMessage(data.message || "Password has been reset successfully!");
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  if (!isTokenValid) {
    return (
      <>
        <Navbar />
        <div className="auth-container">
          <div className="auth-card auth-card--forgot">
            <div className="auth-form-panel">
              <h2>Reset Link Invalid</h2>
              {error && <p className="auth-error">{error}</p>}
              <button onClick={() => navigate("/forgot-password")}>Request New Reset Link</button>
              <button onClick={() => navigate("/login")}>Back to Login</button>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="auth-container">
        <div className="auth-card auth-card--forgot">
          <div className="auth-form-panel">
            <h2>Create New Password</h2>

            {error && <p className="auth-error">{error}</p>}
            {message && <p className="auth-success">{message}</p>}

            <form className="auth-form" onSubmit={handleSubmit}>
              <input
                type="password"
                placeholder="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <button disabled={loading}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>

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

export default ResetPassword;
