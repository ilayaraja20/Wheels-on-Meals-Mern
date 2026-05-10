import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import './Auth.css';
 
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
        const tokenParam = searchParams.get('token');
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
 
        if (!newPassword || !confirmPassword) {
            setError("Please fill all fields");
            return;
        }
 
        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters long");
            return;
        }
 
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }
 
        try {
            setLoading(true);
 
            const response = await fetch("http://localhost:5000/api/auth/reset-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ 
                    token, 
                    newPassword 
                }),
            });
 
            const data = await response.json();
 
            if (response.ok) {
                setMessage(data.message || "Password has been reset successfully!");
                setTimeout(() => {
                    navigate('/login');
                }, 3000);
            } else {
                setError(data.message || "Failed to reset password. Please try again.");
            }
        } catch (error) {
            console.error("Reset password error:", error);
            setError("Network error. Please try again later.");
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
                        <div className="auth-showcase">
                            <p className="auth-eyebrow">Wheels on Meals</p>
                            <h1>Invalid Reset Link</h1>
                            <p className="auth-showcase-text">
                                The password reset link you clicked is invalid or has expired.
                            </p>
                        </div>
                        <div className="auth-form-panel">
                            <div className="auth-form-header">
                                <h2>Reset Link Invalid</h2>
                                <p>Please request a new password reset link.</p>
                            </div>
                            {error && <p className="auth-error">{error}</p>}
                            <div className="auth-success-actions">
                                <button 
                                    onClick={() => navigate('/forgot-password')}
                                    className="auth-btn-primary"
                                >
                                    Request New Reset Link
                                </button>
                                <button 
                                    onClick={() => navigate('/login')}
                                    className="auth-btn-secondary"
                                >
                                    Back to Login
                                </button>
                            </div>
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
                    <div className="auth-showcase">
                        <p className="auth-eyebrow">Wheels on Meals</p>
                        <h1>Reset Password</h1>
                        <p className="auth-showcase-text">
                            Create a new secure password for your account.
                        </p>
 
                        <div className="auth-highlights">
                            <div className="auth-highlight-item">
                                <span className="auth-highlight-number">🔐</span>
                                <span className="auth-highlight-label">Secure password</span>
                            </div>
                            <div className="auth-highlight-item">
                                <span className="auth-highlight-number">✅</span>
                                <span className="auth-highlight-label">Quick reset</span>
                            </div>
                            <div className="auth-highlight-item">
                                <span className="auth-highlight-number">🚀</span>
                                <span className="auth-highlight-label">Instant access</span>
                            </div>
                        </div>
                    </div>
 
                    <div className="auth-form-panel">
                        <div className="auth-form-header">
                            <h2>Create New Password</h2>
                            <p>Enter your new password below.</p>
                        </div>
 
                        {error && <p className="auth-error">{error}</p>}
                        {message && <p className="auth-success">{message}</p>}
 
                        <form className="auth-form" onSubmit={handleSubmit}>
                            <label className="auth-field">
                                <span>New Password</span>
                                <input
                                    type="password"
                                    placeholder="Enter your new password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    minLength="6"
                                />
                            </label>
 
                            <label className="auth-field">
                                <span>Confirm New Password</span>
                                <input
                                    type="password"
                                    placeholder="Confirm your new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    minLength="6"
                                />
                            </label>
 
                            <button type="submit" disabled={loading}>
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
 