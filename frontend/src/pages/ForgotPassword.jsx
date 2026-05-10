import { useState } from "react";
import{ Link , useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Auth.css";

function ForgotPassword (){
    const navigate = useNavigate();
    const [email,setEmail] = useState("");
    const [otp,setOtp] = useState("");
    const [newPassword,setNewPassword] = useState("");
    const [confirmPassword,setConfirmPassword] = useState("");
    const [loading,setLoading] = useState(false);
    const [message,setMessage] = useState("");
    const [error ,setError] = useState("");
    const [step ,setStep] = useState(1);

    const handleSendOTP = async(e) =>{
        e.preventDefault();
        setError("");
        setMessage("");
        if(!email){
            setError("Please enter your email address");
            return;
        }
        const emailRegex =  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)){
            setError("Please enter a valid email");
            return;
        }
        try{
            setLoading(true);
            const response = await fetch ("http://localhost:5000/api/auth/forgot-password",{
                method: "POST",
                headers : {
                    "Content-Type":"application/json",
                },
                body: JSON.stringify({email}),
            });
            const data = await response.json();
            if(response.ok){
                setStep(2);
                setMessage(data.message || "OTP has been sent to your email");
            }else{
                setError(data.message || "Failed to send OTP,Please try again." );
            }
        }catch(error){
            console.error("Forgot password error",error);
            setError("Network error.Please try again later");
        }finally{
            setLoading(false);
        }
    };

    const handleVerifyOTP = async(e) =>{
        e.preventDefault();
        setError("");
        setMessage("");
        if(!otp){
            setError("Please enter the OTP");
            return;
        }
        try{
            setLoading(true);
            const response = await fetch ("http://localhost:5000/api/auth/verify-otp",{
                method: "POST",
                headers : {
                    "Content-Type":"application/json",
                },
                body: JSON.stringify({email, otp}),
            });
            const data = await response.json();
            if(response.ok){
                setStep(3);
                setMessage(data.message || "OTP verified successfully");
            }else{
                setError(data.message || "Invalid OTP,Please try again." );
            }
        }catch(error){
            console.error("OTP verification error",error);
            setError("Network error.Please try again later");
        }finally{
            setLoading(false);
        }
    };

    const handleResetPassword = async(e) =>{
        e.preventDefault();
        setError("");
        setMessage("");
        if(!newPassword || !confirmPassword){
            setError("Please fill all password fields");
            return;
        }
        if(newPassword.length < 6){
            setError("Password must be at least 6 characters long");
            return;
        }
        if(newPassword !== confirmPassword){
            setError("Passwords do not match");
            return;
        }
        try{
            setLoading(true);
            const response = await fetch ("http://localhost:5000/api/auth/reset-password",{
                method: "POST",
                headers : {
                    "Content-Type":"application/json",
                },
                body: JSON.stringify({email, newPassword}),
            });
            const data = await response.json();
            if(response.ok){
                setMessage(data.message || "Password reset successfully");
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            }else{
                setError(data.message || "Failed to reset password,Please try again." );
            }
        }catch(error){
            console.error("Password reset error",error);
            setError("Network error.Please try again later");
        }finally{
            setLoading(false);
        }
    };

    return (
        <>
        <Navbar/>
                    <div className="auth-container">
                <div className="auth-card auth-card--forgot">
                    <div className="auth-showcase">
                        <p className="auth-eyebrow">Wheels on Meals</p>
                        <h1>Reset Password</h1>
                        <p className="auth-showcase-text">
                            {step === 1 
                                ? "Enter your email address and we'll send you an OTP to reset your password."
                                : step === 2
                                ? "Enter the OTP sent to your email address."
                                : "Create your new password."
                            }
                        </p>

                        <div className="auth-highlights">
                            <div className="auth-highlight-item">
                                <span className="auth-highlight-number">🔒</span>
                                <span className="auth-highlight-label">Secure reset</span>
                            </div>
                            <div className="auth-highlight-item">
                                <span className="auth-highlight-number">📧</span>
                                <span className="auth-highlight-label">Email delivery</span>
                            </div>
                            <div className="auth-highlight-item">
                                <span className="auth-highlight-number">⚡</span>
                                <span className="auth-highlight-label">Quick recovery</span>
                            </div>
                        </div>
                    </div>
 
                    <div className="auth-form-panel">
                        <div className="auth-form-header">
                            <h2>
                                {step === 1 ? "Forgot your password?" : 
                                 step === 2 ? "Enter OTP" : "Reset Password"}
                            </h2>
                            <p>
                                {step === 1 
                                    ? "Enter your registered email address to receive an OTP."
                                    : step === 2
                                    ? "Enter the 6-digit OTP sent to your email."
                                    : "Create your new password."
                                }
                            </p>
                        </div>

                        {error && <p className="auth-error">{error}</p>}
                        {message && <p className="auth-success">{message}</p>}

                        {step === 1 && (
                            <form className="auth-form" onSubmit={handleSendOTP}>
                                <label className="auth-field">
                                    <span>Email address</span>
                                    <input
                                        type="email"
                                        placeholder="Enter your registered email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </label>

                                <button type="submit" disabled={loading}>
                                    {loading ? "Sending..." : "Send OTP"}
                                </button>
                            </form>
                        )}

                        {step === 2 && (
                            <form className="auth-form" onSubmit={handleVerifyOTP}>
                                <label className="auth-field">
                                    <span>Enter OTP</span>
                                    <input
                                        type="text"
                                        placeholder="Enter 6-digit OTP"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        maxLength="6"
                                        required
                                    />
                                </label>

                                <button type="submit" disabled={loading}>
                                    {loading ? "Verifying..." : "Verify OTP"}
                                </button>

                                <div className="auth-footer-links" style={{marginTop: "20px"}}>
                                    <span>Didn't receive OTP?</span>
                                    <button 
                                        type="button"
                                        onClick={() => {
                                            setStep(1);
                                            setMessage("");
                                            setError("");
                                        }}
                                        style={{background: "none", border: "none", color: "#007bff", cursor: "pointer", textDecoration: "underline"}}
                                    >
                                        Resend OTP
                                    </button>
                                </div>
                            </form>
                        )}

                        {step === 3 && (
                            <form className="auth-form" onSubmit={handleResetPassword}>
                                <label className="auth-field">
                                    <span>New Password</span>
                                    <input
                                        type="password"
                                        placeholder="Enter new password"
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
                                        placeholder="Confirm new password"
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
                        )}
 
                        <div className="auth-footer-links">
                            <span>Remember your password?</span>
                            <Link to="/login">Back to Login</Link>
                        </div>
                    </div>
                </div>
            </div>
        <Footer/>
        </>
    );
}
export default ForgotPassword;