import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiCheckCircle, FiAlertTriangle, FiDollarSign, FiClock,
  FiUsers, FiFileText, FiAlertCircle,
  FiArrowRight, FiActivity
} from "react-icons/fi";
import axios from "axios";
import "./Home.css";
import "../styles/professional-department.css";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from "recharts";

const Home = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [statsRes, ordersRes, chartStatsRes] = await Promise.all([
          axios.get("https://constructionproject-production.up.railway.app/api/stats"),
          axios.get("https://constructionproject-production.up.railway.app/api/recent-work-orders"),
          axios.get("https://constructionproject-production.up.railway.app/api/chart-stats"),
        ]);
  
        setStats(statsRes.data);
        setRecentOrders(ordersRes.data);
  
        const statsData = chartStatsRes.data;
        const formattedChartData = [
          { name: "Work Receiving", projects: statsData.work_receiving, color: "#366199" },
          { name: "Emergency", projects: statsData.emergency_and_maintainence, color: "#e85d04" },
          { name: "Survey", projects: statsData.survey, color: "#366199" },
          { name: "Permission", projects: statsData.permissions, color: "#366199" },
          { name: "Safety", projects: statsData.safety, color: "#366199" },
          { name: "Work Execution", projects: statsData.work_execution, color: "#366199" },
          { name: "Laboratory", projects: statsData.lab, color: "#366199" },
          { name: "Permission Closing", projects: statsData.permission_closing, color: "#366199" },
          { name: "Work Closing", projects: statsData.work_closing, color: "#366199" },
          { name: "Invoice", projects: statsData.invoice, color: "#366199" },
          { name: "Drawing", projects: statsData.drawing, color: "#366199" },
          { name: "GIS", projects: statsData.gis, color: "#366199" },
          { name: "Store", projects: statsData.store, color: "#366199" },
        ];
        setChartData(formattedChartData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
  
    fetchAllData();
  }, []);

  const getStatusColor = (status) => {
    const statusMap = {
      "Completed": "success",
      "Ongoing": "info",
      "Pending": "warning",
      "Delayed": "danger",
    };
    return statusMap[status] || "neutral";
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="professional-department-container">
      {/* Header Section */}
      <div className="department-header-section">
        <div className="department-header-content">
          <div className="department-title-group">
            <div className="header-icon-wrapper">
              <FiActivity size={32} />
            </div>
            <div className="department-title-text">
              <h1>Dashboard</h1>
              <p>Overview of all construction projects and activities</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview Bar */}
      <div className="data-info-bar" style={{ 
        display: 'flex', 
        gap: 'var(--space-4)', 
        flexWrap: 'wrap',
        padding: 'var(--space-4)',
        background: 'white',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        marginBottom: 'var(--space-5)'
      }}>
        <div className="info-item" style={{ flex: '1', minWidth: '200px' }}>
          <FiCheckCircle size={18} style={{ color: '#10b981' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{stats.projectsCompleted || 0}</span>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Projects Completed</span>
          </div>
        </div>
        <div className="info-item" style={{ flex: '1', minWidth: '200px' }}>
          <FiAlertTriangle size={18} style={{ color: '#f59e0b' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{stats.ongoingEmergencies || 0}</span>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Ongoing Emergencies</span>
          </div>
        </div>
        <div className="info-item" style={{ flex: '1', minWidth: '200px' }}>
          <FiDollarSign size={18} style={{ color: '#10b981' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>${stats.budget ? stats.budget.toLocaleString() : 0}</span>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Total Budget</span>
          </div>
        </div>
        <div className="info-item" style={{ flex: '1', minWidth: '200px' }}>
          <FiClock size={18} style={{ color: '#3b82f6' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b' }}>{stats.pendingApprovals || 0}</span>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Pending Approvals</span>
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Recent Work Orders</h2>
          <button 
            className="btn btn-ghost btn-sm"
            onClick={() => navigate("/management")}
          >
            View All
            <FiArrowRight size={16} />
          </button>
        </div>
        
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th>Work Order #</th>
                <th>Job Type</th>
                <th>Sub Section</th>
                <th>Receiving Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length > 0 ? (
                recentOrders.slice(0, 5).map((order, idx) => (
                  <tr key={idx}>
                    <td className="font-medium">{order.work_order_id}</td>
                    <td>{order.job_type || "-"}</td>
                    <td>{order.sub_section || "-"}</td>
                    <td>{order.receiving_date ? new Date(order.receiving_date).toLocaleDateString() : "-"}</td>
                    <td>
                      <span className={`badge badge-${getStatusColor(order.status)}`}>
                        {order.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    <div className="empty-state">
                      <FiFileText size={48} />
                      <p>No recent work orders</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Chart Section */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Department Activity</h2>
        </div>
        
        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={320}>
              <BarChart 
                data={chartData}
                margin={{ top: 20, right: 20, bottom: 60, left: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: "#64748b" }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)"
                  }}
                />
                <Bar 
                  dataKey="projects" 
                  fill="#366199"
                  radius={[6, 6, 0, 0]}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      {/* Quick Actions Section */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Quick Actions</h2>
        </div>
        
        <div className="quick-actions-grid">
            <button 
              className="quick-action-card"
              onClick={() => navigate("/Departments/work-receiving-department")}
            >
              <FiFileText size={24} />
              <span>New Work Order</span>
            </button>
            
            <button 
              className="quick-action-card"
              onClick={() => navigate("/management")}
            >
              <FiActivity size={24} />
              <span>View Reports</span>
            </button>
            
            <button 
              className="quick-action-card"
              onClick={() => navigate("/users")}
            >
              <FiUsers size={24} />
              <span>Manage Users</span>
            </button>
            
            <button 
              className="quick-action-card"
              onClick={() => navigate("/Departments/EmergencyMaintainence")}
            >
              <FiAlertCircle size={24} />
              <span>Emergency</span>
            </button>
          </div>
        </div>
    </div>
  );
};

export default Home;
