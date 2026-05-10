import { useState } from "react";
import { loginUser } from "../Services/authService";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import './Auth.css';

function UserLogin () {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error , setError ] = useState('');
    const [loading, setLoading ] = useState(false); // ✅ FIXED

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if(!email || !password){
            setError('Please fill all the fields');
            return;
        }

        try {
            setLoading(true);

            const res = await loginUser({ email, password });
            const user = res.user;
            const token = res.accessToken;
            alert("Login Successfully");

            if(!user || !token ){
                setError("Invalid login");
                return;
            }

            login({user,token});

            const role = user.role?.toLowerCase().trim(); // ✅ FIXED

            switch(role){
                case "admin":
                    navigate('/admin-dashboard');
                    break;

                case "owner":
                    navigate('/owner-dashboard'); // ✅ FIXED
                    break;

                case "user":
                    navigate("/user-dashboard");
                    break;

                default:
                    navigate('/');
            }

        } catch (error) {
            console.log("Login Error:", error);
            setError(error.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
        <Navbar/>
        
        <div className="auth-container">
            <div className="auth-card auth-card--login">
                <div className="auth-showcase">
                    <p className="auth-eyebrow">Wheels on Meals</p>
                    <h1>Welcome back</h1>
                    <p className="auth-showcase-text">
                        Sign in to manage orders, track deliveries, and keep your food service running smoothly.
                    </p>

                    <div className="auth-highlights">
                        <div className="auth-highlight-item">
                            <span className="auth-highlight-number">24/7</span>
                            <span className="auth-highlight-label">Order access</span>
                        </div>
                        <div className="auth-highlight-item">
                            <span className="auth-highlight-number">Fast</span>
                            <span className="auth-highlight-label">Role-based redirect</span>
                        </div>
                        <div className="auth-highlight-item">
                            <span className="auth-highlight-number">Secure</span>
                            <span className="auth-highlight-label">Protected login flow</span>
                        </div>
                    </div>
                </div>

                <div className="auth-form-panel">
                    <div className="auth-form-header">
                        <h2>Login to your account</h2>
                        <p>Use your registered email and password to continue.</p>
                    </div>

                    {error && <p className="auth-error">{error}</p>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <label className="auth-field">
                            <span>Email address</span>
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </label>

                        <label className="auth-field">
                            <span>Password</span>
                            <input
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </label>

                        <button type="submit" disabled={loading}>
                            {loading ? "Logging in..." : "Login"}
                        </button>
                    </form>

                    <div className="auth-footer-links">
                        <div className="auth-footer-row">
                            <span>New here?</span>
                            <Link to="/register">Create an account</Link>
                        </div>
                        <div className="auth-footer-row">
                            <span>Forgot password?</span>
                            <Link to="/forgot-password">Reset password</Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <Footer/>
        </>
        
    );
}

export default UserLogin;
