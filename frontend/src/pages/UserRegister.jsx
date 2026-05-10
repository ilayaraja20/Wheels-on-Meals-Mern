import React , {useState} from 'react';
import { registerUser } from "../Services/authService";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import './Auth.css';

function UserRegister () {
    const navigate = useNavigate();
    const [role ,setRole] = useState("user");
    const [name , setName] = useState("");
    const [email , setEmail] = useState("");
    const [password ,setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
   
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!name || !email || !password) {
            setError("Please fill in all fields.");
            return;
        }

        const userData = { name, email, password, role };

        try{
            setLoading(true);
            const response = await registerUser(userData);
            console.log("Register successful:", response);
            setSuccess("Account created successfully. You can login now.");
            setName("");
            setEmail("");
            setPassword("");
            setRole("user");
            setTimeout(() => navigate("/login"), 1200);
        } catch (error) {
            console.log("Register failed:", error);
            setError(error.message || error || "User registration failed.");
        } finally {
            setLoading(false);
        }
    };

 return (
  <>
    <Navbar />

    <div className="auth-container">
      <div className="auth-card auth-card--login">
          <div className="auth-showcase auth-showcase--register">
              <p className="auth-eyebrow">Join Wheels on Meals</p>
              <h1>Create your account</h1>
              <p className="auth-showcase-text">
                  Start discovering restaurants, managing bookings, and building a smoother dining experience from one place.
              </p>

              <div className="auth-highlights">
                  <div className="auth-highlight-item">
                      <span className="auth-highlight-number">Smart</span>
                      <span className="auth-highlight-label">Role-based account setup</span>
                  </div>
                  <div className="auth-highlight-item">
                      <span className="auth-highlight-number">Quick</span>
                      <span className="auth-highlight-label">Simple onboarding flow</span>
                  </div>
                  <div className="auth-highlight-item">
                      <span className="auth-highlight-number">Ready</span>
                      <span className="auth-highlight-label">Access your dashboard faster</span>
                  </div>
              </div>
          </div>

          <div className="auth-form-panel">
              <div className="auth-form-header">
                  <h2>Create your profile</h2>
                  <p>Choose your role and enter your details to get started.</p>
              </div>

              {error && <p className="auth-error">{error}</p>}
              {success && <p className="auth-success">{success}</p>}

              <form className="auth-form" onSubmit={handleSubmit}>
                  <label className="auth-field">
                      <span>Account type</span>
                      <select value={role} onChange={(e) => setRole(e.target.value)}>
                          <option value="user">User</option>
                          <option value="owner">Owner</option>
                      </select>
                  </label>

                  <label className="auth-field">
                      <span>Full name</span>
                      <input
                          type="text"
                          value={name}
                          placeholder="Enter your full name"
                          onChange={(e) => setName(e.target.value)}
                      />
                  </label>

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
                          placeholder="Create a password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                      />
                  </label>

                  <button type="submit" disabled={loading}>
                      {loading ? "Creating account..." : "Register"}
                  </button>
              </form>

              <div className="auth-footer-links">
                  <span>Already have an account?</span>
                  <Link to="/login">Login here</Link>
              </div>
          </div>
      </div>
    </div>

    <Footer />
  </>
  );
}
export default UserRegister;
