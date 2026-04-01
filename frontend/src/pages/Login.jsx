import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleEmail, setGoogleEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();
    
    if (!normalizedEmail || !password) {
      setError("Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/auth/login", {
        email: normalizedEmail,
        password
      });

      if (response.data.success) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        navigate("/home");
      }
    } catch (error) {
      setError(error.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLoginClick = () => {
    setShowGoogleModal(true);
    setError("");
  };

  const handleGoogleLogin = async () => {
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
      setError(error.response?.data?.error || "Google login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin(e);
    }
  };

  return (
    <>
      <div className="login-container">
        <div className="login-box">
          <h2>AI Study Assistant</h2>
          <p className="subtitle">Welcome back!</p>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Email</label>
              <div className="input-with-icon">
                <span className="input-icon">📧</span>
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={loading}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <span className="input-icon">🔒</span>
                <input 
                  type="password" 
                  placeholder="Enter your password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={loading}
                />
              </div>
            </div>

            <button className="submit-btn" type="submit" disabled={loading}>
              {loading ? <span className="loading-spinner"></span> : "Login"}
            </button>
          </form>

          <div className="divider">OR</div>

          <button className="google-btn" onClick={handleGoogleLoginClick} disabled={loading}>
            <span className="google-icon">G</span> Login with Google
          </button>

          <div className="toggle-form">
            Don't have an account? <span className="toggle-link" onClick={() => navigate("/signup")}>Sign Up</span>
          </div>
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

            <button className="modal-continue-btn" onClick={handleGoogleLogin} disabled={loading}>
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

export default Login;