import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./singup.css";

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSignup = async () => {
    setError("");
    const normalizedEmail = formData.email.trim().toLowerCase();

    if (!formData.name || !normalizedEmail || !formData.password || !formData.confirmPassword) {
      setError("Please fill all fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    try {
      const response = await api.post("/auth/signup", {
        name: formData.name,
        email: normalizedEmail,
        password: formData.password
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        navigate("/home");
      }
    } catch (error) {
      setError(error.response?.data?.error || "Signup failed");
    }
  };

  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignupClick = () => {
    setShowGoogleModal(true);
    setError("");
  };

  const handleGoogleSignup = async () => {
    const normalizedGoogleEmail = googleEmail.trim().toLowerCase();

    if (!normalizedGoogleEmail) {
      setError("Please enter your email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedGoogleEmail)) {
      setError("Please enter a valid email");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/google", {
        email: normalizedGoogleEmail,
        name: normalizedGoogleEmail.split('@')[0],
        googleId: `google_${Date.now()}`,
        profilePicture: ""
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        setShowGoogleModal(false);
        navigate("/home");
      }
    } catch (error) {
      setError(error.response?.data?.error || "Google signup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSignup();
    }
  };

  return (
    <>
      <div className="signup-container">
        <div className="signup-box">
          <h2>Create Account</h2>
          <p className="subtitle">Join AI Study Assistant</p>

          {error && <div className="error-message">{error}</div>}

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />

          <button className="signup-btn" onClick={handleSignup} disabled={loading}>
            {loading ? "Signing up..." : "Sign Up"}
          </button>

          <div className="divider">
            <span>OR</span>
          </div>

          <button className="google-btn" onClick={handleGoogleSignupClick} disabled={loading}>
            <span className="google-icon">G</span> Sign up with Google
          </button>

          <p className="login-link">
            Already have an account?{" "}
            <span onClick={() => navigate("/")} className="link">
              Login here
            </span>
          </p>
        </div>
      </div>

      {/* Google Email Selection Modal */}
      {showGoogleModal && (
        <div className="modal-overlay" onClick={() => setShowGoogleModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowGoogleModal(false)}>×</button>
            <h3>Choose an account</h3>
            <p className="modal-subtitle">to continue to AI Study Assistant</p>
            
            <div className="email-input-container">
              <input
                type="email"
                placeholder="Enter your email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                className="modal-email-input"
                autoFocus
              />
            </div>

            <button className="modal-continue-btn" onClick={handleGoogleSignup} disabled={loading}>
              {loading ? "Processing..." : "Continue"}
            </button>

            <div className="modal-footer">
              <p>Google will share your name, email address, and profile picture with AI Study Assistant.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Signup;