import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiHome, FiLayers, FiUsers, FiChevronLeft, FiChevronRight,
  FiFileText, FiMapPin, FiShield, FiTool, FiCheckSquare, FiXSquare,
  FiMap, FiPackage, FiDollarSign, FiAlertCircle, FiBarChart2, FiLogOut, FiChevronDown, FiChevronUp, FiX
} from 'react-icons/fi';
import { useAuth } from './AuthContext';
import './AppLayout.css';

const AppLayout = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [departmentsExpanded, setDepartmentsExpanded] = useState(true);
  const [notification, setNotification] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleLogout = () => {
    logout();
    showNotification('Successfully logged out', 'success');
    setTimeout(() => navigate('/'), 500);
  };

  // Check if we're on a page that shouldn't show layout
  const noLayoutPages = ['/', '/credentials'];
  if (noLayoutPages.includes(location.pathname)) {
    return <>{children}</>;
  }

  return (
    <div className="app-layout">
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

      {/* Sidebar */}
      <aside className={`app-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="sidebar-logo">
              <div className="logo-icon">
                <FiLayers size={24} />
              </div>
              <span className="logo-text">MMC Construction</span>
            </div>
          )}
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label="Toggle Sidebar"
          >
            {sidebarCollapsed ? <FiChevronRight size={20} /> : <FiChevronLeft size={20} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {/* Main Section */}
          <div className="nav-section">
            {!sidebarCollapsed && <div className="nav-section-title">Main</div>}
            <Link
              to="/home"
              className={`nav-item ${location.pathname === '/home' ? 'active' : ''}`}
            >
              <FiHome className="nav-icon" size={20} />
              {!sidebarCollapsed && <span className="nav-text">Dashboard</span>}
            </Link>
            <Link
              to="/management"
              className={`nav-item ${location.pathname === '/management' ? 'active' : ''}`}
            >
              <FiBarChart2 className="nav-icon" size={20} />
              {!sidebarCollapsed && <span className="nav-text">Management</span>}
            </Link>
            <Link
              to="/users"
              className={`nav-item ${location.pathname === '/users' ? 'active' : ''}`}
            >
              <FiUsers className="nav-icon" size={20} />
              {!sidebarCollapsed && <span className="nav-text">User Management</span>}
            </Link>
          </div>

          {/* Departments Section */}
          <div className="nav-section">
            {!sidebarCollapsed && (
              <button 
                className="nav-section-toggle"
                onClick={() => setDepartmentsExpanded(!departmentsExpanded)}
              >
                <span className="nav-section-title">Departments</span>
                {departmentsExpanded ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
              </button>
            )}
            
            <div className={`departments-list ${departmentsExpanded || sidebarCollapsed ? 'expanded' : 'collapsed'}`}>
              <Link
                to="/Departments/work-receiving-department"
                className={`nav-item ${location.pathname.includes('work-receiving') ? 'active' : ''}`}
              >
                <FiFileText className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Work Receiving</span>}
              </Link>

              <Link
                to="/Departments/EmergencyMaintainence"
                className={`nav-item ${location.pathname.includes('Emergency') ? 'active' : ''}`}
              >
                <FiAlertCircle className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Emergency & Maint.</span>}
              </Link>

              <Link
                to="/Departments/survey-department"
                className={`nav-item ${location.pathname.includes('survey') ? 'active' : ''}`}
              >
                <FiMapPin className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Survey</span>}
              </Link>

              <Link
                to="/Departments/permission-department"
                className={`nav-item ${location.pathname.includes('permission-department') ? 'active' : ''}`}
              >
                <FiCheckSquare className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Permission</span>}
              </Link>

              <Link
                to="/Departments/safety-department"
                className={`nav-item ${location.pathname.includes('safety') ? 'active' : ''}`}
              >
                <FiShield className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Safety</span>}
              </Link>

              <Link
                to="/Departments/work-execution-department"
                className={`nav-item ${location.pathname.includes('work-execution') ? 'active' : ''}`}
              >
                <FiTool className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Work Execution</span>}
              </Link>

              <Link
                to="/Departments/Laboratory"
                className={`nav-item ${location.pathname.includes('Laboratory') ? 'active' : ''}`}
              >
                <FiLayers className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Laboratory</span>}
              </Link>

              <Link
                to="/Departments/permission-closing-department"
                className={`nav-item ${location.pathname.includes('permission-closing') ? 'active' : ''}`}
              >
                <FiXSquare className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Permission Closing</span>}
              </Link>

              <Link
                to="/Departments/work-closing-department"
                className={`nav-item ${location.pathname.includes('work-closing') ? 'active' : ''}`}
              >
                <FiCheckSquare className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Work Closing</span>}
              </Link>

              <Link
                to="/Departments/Invoice"
                className={`nav-item ${location.pathname.includes('Invoice') ? 'active' : ''}`}
              >
                <FiDollarSign className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Invoice</span>}
              </Link>

              <Link
                to="/Departments/drawing"
                className={`nav-item ${location.pathname.includes('drawing') ? 'active' : ''}`}
              >
                <FiMap className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Drawing</span>}
              </Link>

              <Link
                to="/Departments/gis"
                className={`nav-item ${location.pathname.includes('gis') ? 'active' : ''}`}
              >
                <FiMap className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">GIS</span>}
              </Link>

              <Link
                to="/Departments/store"
                className={`nav-item ${location.pathname.includes('store') ? 'active' : ''}`}
              >
                <FiPackage className="nav-icon" size={20} />
                {!sidebarCollapsed && <span className="nav-text">Store</span>}
              </Link>
            </div>
          </div>

          {/* System Section - Always Visible */}
          <div className="nav-section nav-section-bottom">
            {!sidebarCollapsed && <div className="nav-section-title">System</div>}
            <button className="nav-item" onClick={handleLogout}>
              <FiLogOut className="nav-icon" size={20} />
              {!sidebarCollapsed && <span className="nav-text">Logout</span>}
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="app-main">
        {/* Top Bar */}
        <header className="app-header">
          <div className="header-content">
            <div className="header-left">
              <h1 className="page-title">
                {getPageTitle(location.pathname)}
              </h1>
            </div>
            <div className="header-right">
              {/* Add user profile, notifications, etc. */}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="app-content">
          {children}
        </main>
      </div>
    </div>
  );
};

// Helper function to get page title
const getPageTitle = (pathname) => {
  const titles = {
    '/home': 'Dashboard Overview',
    '/management': 'Project Management',
    '/users': 'User Management',
    '/Departments/work-receiving-department': 'Work Receiving',
    '/Departments/EmergencyMaintainence': 'Emergency & Maintenance',
    '/Departments/survey-department': 'Survey Department',
    '/Departments/permission-department': 'Permission Department',
    '/Departments/safety-department': 'Safety Department',
    '/Departments/work-execution-department': 'Work Execution',
    '/Departments/Laboratory': 'Laboratory Testing',
    '/Departments/permission-closing-department': 'Permission Closing',
    '/Departments/work-closing-department': 'Work Closing',
    '/Departments/Invoice': 'Invoice Management',
    '/Departments/drawing': 'Drawing Department',
    '/Departments/gis': 'GIS Department',
    '/Departments/store': 'Store & Inventory',
  };
  return titles[pathname] || 'Construction Management';
};

export default AppLayout;
