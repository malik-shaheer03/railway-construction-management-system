import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiUserPlus, FiEdit, FiTrash, FiX, FiUser, FiMail, 
  FiLock, FiBriefcase, FiSave, FiAlertCircle, FiUsers
} from "react-icons/fi";
import "../styles/professional-department.css";
import "./UserManagement.css";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    username: ""
  });
  const [formErrors, setFormErrors] = useState({});
  const [notification, setNotification] = useState(null);

  const departments = [
    "Work Receiving",
    "Survey",
    "Permission",
    "Safety",
    "Work Execution",
    "Permission Closing",
    "Work Closing",
    "Drawing",
    "GIS",
    "Store",
  ];

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get("https://constructionproject-production.up.railway.app/api/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users", error);
      showNotification("Failed to fetch users", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddUser = () => {
    setCurrentUser(null);
    setFormData({ name: "", email: "", password: "", username: "" });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEditUser = (user) => {
    setCurrentUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: "",
      username: user.username
    });
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm("Are you sure you want to delete " + userName + "?")) {
      return;
    }

    try {
      await axios.delete("https://constructionproject-production.up.railway.app/api/delete-users/" + userId);
      showNotification("User deleted successfully", "success");
      setUsers(users.filter((user) => user.id !== userId));
    } catch (error) {
      console.error("Error deleting user", error);
      showNotification("Failed to delete user", "error");
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email address";
    }

    if (!currentUser && !formData.password.trim()) {
      errors.password = "Password is required";
    } else if (formData.password && formData.password.length < 4) {
      errors.password = "Password must be at least 4 characters";
    }

    if (!formData.username) {
      errors.username = "Department is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      if (currentUser) {
        await axios.put(
          "https://constructionproject-production.up.railway.app/api/users/" + currentUser.id,
          formData
        );
        showNotification("User updated successfully", "success");
      } else {
        await axios.post(
          "https://constructionproject-production.up.railway.app/api/usermanagement/save_users",
          formData
        );
        showNotification("User created successfully", "success");

        const subject = "User Registration Confirmation";
        const text = "Welcome to Mansour Al Mosaid Group!\n\nDear " + formData.name + ",\n\nYour registration was successful!\n\nUsername: " + formData.username + "\nPassword: " + formData.password + "\n\nPlease keep this information secure.\n\nRegards,\nMansour Al Mosaid Group Team";
        
        sendEmail(formData.email, subject, text);
      }

      await fetchUsers();
      setIsModalOpen(false);
      setCurrentUser(null);
    } catch (error) {
      console.error("Error saving user", error);
      showNotification("Failed to save user", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendEmail = (to, subject, text) => {
    axios.post("https://constructionproject-production.up.railway.app/api/send-email", { 
      to, 
      subject, 
      text 
    })
      .then(() => console.log("Email sent successfully"))
      .catch((error) => console.error("Error sending email:", error));
  };

  const handleInputChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (formErrors[field]) {
      setFormErrors({ ...formErrors, [field]: "" });
    }
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="user-management-loading">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="professional-department-container">
      {notification && (
        <div className={`notification-toast notification-${notification.type}`}>
          <FiAlertCircle size={20} />
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>
            <FiX size={18} />
          </button>
        </div>
      )}

      {/* Header Section */}
      <div className="department-header-section">
        <div className="department-header-content">
          <div className="department-title-group">
            <div className="header-icon-wrapper">
              <FiUsers size={32} />
            </div>
            <div className="department-title-text">
              <h1>User Management</h1>
              <p>Manage system users and department access</p>
            </div>
          </div>
          <button className="btn btn-primary" onClick={handleAddUser}>
            <FiUserPlus size={18} />
            Add User
          </button>
        </div>
      </div>

      <div className="department-table-section">
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar">
                        <FiUser size={16} />
                      </div>
                      <span>{user.name}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className="badge badge-department">{user.username}</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon-action btn-edit"
                        onClick={() => handleEditUser(user)}
                        title="Edit user"
                      >
                        <FiEdit size={16} />
                      </button>
                      <button
                        className="btn-icon-action btn-delete"
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        title="Delete user"
                      >
                        <FiTrash size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="empty-state-cell">
                  <div className="empty-content">
                    <FiUser size={48} />
                    <p>No users found</p>
                    <span>Click "Add User" to create your first user</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{currentUser ? "Edit User" : "Add New User"}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="modal-form">
              <div className="form-group">
                <label className="form-label">
                  <FiUser size={16} />
                  <span>Full Name</span>
                </label>
                <input
                  type="text"
                  className={"form-input" + (formErrors.name ? " error" : "")}
                  placeholder="Enter full name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                />
                {formErrors.name && (
                  <span className="error-message">{formErrors.name}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiMail size={16} />
                  <span>Email Address</span>
                </label>
                <input
                  type="email"
                  className={"form-input" + (formErrors.email ? " error" : "")}
                  placeholder="user@example.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                />
                {formErrors.email && (
                  <span className="error-message">{formErrors.email}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiLock size={16} />
                  <span>Password</span>
                  {currentUser && <span className="label-hint">(leave blank to keep current)</span>}
                </label>
                <input
                  type="password"
                  className={"form-input" + (formErrors.password ? " error" : "")}
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={(e) => handleInputChange("password", e.target.value)}
                />
                {formErrors.password && (
                  <span className="error-message">{formErrors.password}</span>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiBriefcase size={16} />
                  <span>Department</span>
                </label>
                <select
                  className={"form-select" + (formErrors.username ? " error" : "")}
                  value={formData.username}
                  onChange={(e) => handleInputChange("username", e.target.value)}
                >
                  <option value="">Select department...</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {formErrors.username && (
                  <span className="error-message">{formErrors.username}</span>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="loading-spinner-small"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FiSave size={16} />
                      <span>{currentUser ? "Update User" : "Create User"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
