import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { FiLayers, FiLock, FiAlertCircle, FiX } from 'react-icons/fi';
import axios from "axios";
import './PasswordGate.css';

const departments = [
  { name:  "Work Receiving", path: "/Departments/work-receiving-department" },
  { name:   "Survey", path:"/Departments/survey-department" },
  { name:   "Permission",path: "/Departments/permission-department" },
  { name:   "Safety", path: "/Departments/safety-department" },
  { name:   "Work Execution", path: "/Departments/work-execution-department" },
  { name:   "Permission Closing", path: "/Departments/permission-closing-department" },
  { name:   "Work Closing ", path: "/Departments/work-closing-department" },
  { name:   "Drawing", path: "/Departments/drawing" },
  { name:   "GIS", path: "/Departments/gis" },
  { name:   "Store", path: "/Departments/store" },
];

const PasswordGate = () => {
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Admin login check
    if (username === "admin" && password === "admin123") {
      login();
      showNotification('Welcome back, Admin!', 'success');
      setTimeout(() => navigate("/home"), 500);
      return;
    }

    try {
      const response = await axios.get(`https://constructionproject-production.up.railway.app/api/users`);
      const users = response.data;

      const user = users.find(
        (user) => user.department === username && user.password === password
      );

      if (user) {
        const matchedDept = departments.find((d) => d.name === user.department);
        if (matchedDept) {
          login();
          showNotification(`Welcome to ${user.department}!`, 'success');
          setTimeout(() => navigate(matchedDept.path), 500);
        } else {
          setError("Department path not found.");
          setLoading(false);
        }
      } else {
        setError("Invalid username or password. Please try again.");
        setLoading(false);
      }
    } catch (error) {
      console.error("Error fetching users", error);
      setError("Error checking credentials. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="password-gate">
      {/* Toast Notification */}
      {notification && (
        <div className={`notification-toast notification-${notification.type}`}>
          <FiAlertCircle size={20} />
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>
            <FiX size={18} />
          </button>
        </div>
      )}

      <div className="password-gate-container">
        {/* Left Panel - Branding */}
        <div className="password-gate-brand">
          <div className="brand-content">
            <div className="brand-logo">
              <div className="brand-logo-icon">
                <FiLayers size={48} />
              </div>
              <h1 className="brand-title">MMC Construction</h1>
              <p className="brand-subtitle">Project Management System</p>
            </div>
            
            <div className="brand-features">
              <div className="brand-feature">
                <div className="feature-number">13</div>
                <div className="feature-label">Departments</div>
              </div>
              <div className="brand-feature">
                <div className="feature-number">100%</div>
                <div className="feature-label">Workflow Tracking</div>
              </div>
              <div className="brand-feature">
                <div className="feature-number">24/7</div>
                <div className="feature-label">Operations</div>
              </div>
            </div>

            <div className="brand-footer">
              <p className="brand-tagline">
                Professional construction management built for serious work
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="password-gate-form-panel">
          <div className="form-container">
            <div className="form-header">
              <div className="form-icon">
                <FiLock size={32} />
              </div>
              <h2 className="form-title">Secure Access</h2>
              <p className="form-description">
                Enter your credentials to access the system
              </p>
            </div>

            <form className="login-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="username" className="form-label">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  className={`form-input ${error ? 'input-error' : ''}`}
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError('');
                  }}
                  disabled={loading}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  className={`form-input ${error ? 'input-error' : ''}`}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  disabled={loading}
                  required
                />
              </div>

              {error && (
                <div className="form-error">
                  <FiAlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg w-full"
                disabled={loading || !username || !password}
              >
                {loading ? (
                  <>
                    <span className="btn-spinner"></span>
                    Authenticating...
                  </>
                ) : (
                  'Access System'
                )}
              </button>
            </form>

            <div className="form-footer">
              <p className="footer-text">
                Authorized personnel only. All access is monitored.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PasswordGate;
