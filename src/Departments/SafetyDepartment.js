import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiCalendar, FiFileText, FiSave, FiX, FiAlertCircle,
  FiDownload, FiUpload, FiCheck, FiShield, FiAlertTriangle,
  FiCheckCircle, FiXCircle, FiClock, FiPackage
} from "react-icons/fi";
import "./SafetyDepartment.css";
import "../styles/professional-department.css";

const processSafetyData = (data) => {
  const today = new Date();
  return data.map((record) => {
    if (record.safety_created_at && record.permission_created_at) {
      const workCreatedAt = new Date(record.permission_created_at);
      const surveyCreatedAt = new Date(record.safety_created_at);
      const deadline = new Date(workCreatedAt);
      deadline.setDate(deadline.getDate() + 5);

      let deliveryStatus = "On Time";

      if (surveyCreatedAt > deadline) {
        deliveryStatus = "Delayed";
      } else if (surveyCreatedAt < deadline) {
        deliveryStatus = "On Time";
      } else if ((deadline - today) / (1000 * 60 * 60 * 24) <= 1) {
        deliveryStatus = "Near Deadline";
      }

      return { ...record, deadline, delivery_status: deliveryStatus };
    }
    return record;
  });
};

const SafetyDepartment = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [formData, setFormData] = useState({
    siteRecheckingDate: "",
    safetyPenalties: "",
    remarks: "",
  });

  const safetyItems = [
    { label: "Safety Signs", key: "safety_signs", completedKey: "safety_signs_completed" },
    { label: "Safety Barriers", key: "safety_barriers", completedKey: "safety_barriers_completed" },
    { label: "Safety Lights", key: "safety_lights", completedKey: "safety_lights_completed" },
    { label: "Safety Boards", key: "safety_boards", completedKey: "safety_board_completed" },
    { label: "Safety Documentation", key: "safety_documentation", completedKey: "safety_documentation_completed" },
    { label: "Safety Permission", key: "permissions", completedKey: "permissions_completed" },
  ];

  const fetchSafetyData = useCallback(async () => {
    setLoading(true);
    try {
      const [comingResponse, safetyResponse] = await Promise.all([
        axios.get("https://constructionproject-production.up.railway.app/api/safety/safety-coming"),
        axios.get("https://constructionproject-production.up.railway.app/api/safety/safety-data"),
      ]);

      const updatedData = processSafetyData(safetyResponse.data);
      setUpperData(comingResponse.data || []);
      setLowerData(updatedData);

      await Promise.all(
        updatedData.map(async (record) => {
          if (record.work_order_id && record.delivery_status) {
            try {
              await axios.put("https://constructionproject-production.up.railway.app/api/safety/update-delivery-status", {
                work_order_id: record.work_order_id,
                delivery_status: record.delivery_status,
              });
            } catch (error) {
              console.error("Error updating delivery status:", error);
            }
          }
        })
      );
    } catch (error) {
      console.error("Error fetching safety data:", error);
      showNotification("Failed to fetch safety data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSafetyData();
  }, [fetchSafetyData]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddData = async (record) => {
    try {
      await axios.post("https://constructionproject-production.up.railway.app/api/safety/save-safety-workorder", {
        work_order_id: record.work_order_id,
        permission_number: record.permission_number,
      });

      showNotification("Work order added to safety processing!", "success");
      await fetchSafetyData();
    } catch (error) {
      console.error("Error saving work order:", error);
      showNotification("Error adding work order", "error");
    }
  };

  const handleFileUpload = async (fieldName, files, workOrderId) => {
    if (!files || files.length === 0) return;

    const formDataObj = new FormData();
    
    Array.from(files).forEach(file => {
      formDataObj.append("file", file);
    });

    formDataObj.append("work_order_id", workOrderId);

    try {
      const response = await axios.post(
        "https://constructionproject-production.up.railway.app/api/safety/upload-safety-files/" + fieldName,
        formDataObj,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setUploadedFiles(prev => ({
        ...prev,
        [fieldName]: [...(prev[fieldName] || []), ...(response.data.filePaths || [])]
      }));

      showNotification("Files uploaded successfully!", "success");
    } catch (error) {
      console.error("Upload error:", error);
      showNotification("Upload failed: " + (error.response?.data?.message || error.message), "error");
    }
  };

  const handleRemoveFile = (key, index) => {
    setUploadedFiles((prev) => {
      const updated = [...(prev[key] || [])];
      updated.splice(index, 1);
      return { ...prev, [key]: updated };
    });
  };

  const handleSaveSafetyItem = async (item, workOrderId) => {
    try {
      if (!workOrderId) {
        showNotification("Work Order ID is missing!", "error");
        return;
      }

      const uploadedFilesArray = uploadedFiles[item.key] || [];

      const dataToSend = {
        [item.key]: uploadedFilesArray.join(","),
        [item.completedKey]: true,
        work_order_id: workOrderId,
      };

      let endpoint = "";
      if (item.key === "safety_signs") endpoint = "save-safety-signs";
      else if (item.key === "safety_barriers") endpoint = "save-safety-barriers";
      else if (item.key === "safety_lights") endpoint = "save-safety-lights";
      else if (item.key === "safety_boards") endpoint = "save-safety-boards";
      else if (item.key === "safety_documentation") endpoint = "save-safety-document";
      else if (item.key === "permissions") endpoint = "save-safety-permission";

      await axios.post("https://constructionproject-production.up.railway.app/api/safety/" + endpoint, dataToSend);

      showNotification(item.label + " saved successfully!", "success");
      await fetchSafetyData();

      setUploadedFiles(prev => ({ ...prev, [item.key]: [] }));
    } catch (error) {
      console.error("Error saving field:", error);
      showNotification("Error saving " + item.label, "error");
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleSaveData = async (workOrderId) => {
    try {
      if (!workOrderId) {
        showNotification("Work Order ID is missing!", "error");
        return;
      }

      const { siteRecheckingDate, remarks, safetyPenalties } = formData;

      if (!siteRecheckingDate || !remarks || !safetyPenalties) {
        showNotification("Please fill all required fields!", "error");
        return;
      }

      if (isNaN(safetyPenalties) || Number(safetyPenalties) < 0) {
        showNotification("Safety Penalties must be a valid non-negative number.", "error");
        return;
      }

      const dataToSend = {
        site_rechecking_date: siteRecheckingDate,
        remarks: remarks.trim(),
        safety_penalties: Number(safetyPenalties),
        work_order_id: workOrderId,
      };

      await axios.post("https://constructionproject-production.up.railway.app/api/safety/save-safety", dataToSend);

      showNotification("Safety data saved successfully!", "success");
      await fetchSafetyData();

      setFormData({
        siteRecheckingDate: "",
        safetyPenalties: "",
        remarks: "",
      });
    } catch (error) {
      console.error("Error saving data:", error);
      showNotification("Error saving data: " + (error.response?.data || error.message), "error");
    }
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading safety data...</p>
        </div>
      </div>
    );
  }

  const pendingOrders = upperData.length;
  const completedChecks = lowerData.filter((r) => 
    r.safety_signs_completed && r.safety_barriers_completed && 
    r.safety_lights_completed && r.safety_board_completed &&
    r.safety_documentation_completed && r.permissions_completed
  ).length;
  const nearDeadline = lowerData.filter((r) => {
    if (!r.site_rechecking_date) return false;
    const recheckDate = new Date(r.site_rechecking_date);
    const today = new Date();
    const daysLeft = Math.ceil((recheckDate - today) / (1000 * 60 * 60 * 24));
    return daysLeft <= 3 && daysLeft >= 0;
  }).length;

  return (
    <div className="professional-department-container">
      {notification && (
        <div className={"notification-toast notification-" + notification.type}>
          <FiAlertCircle size={20} />
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)}>
            <FiX size={18} />
          </button>
        </div>
      )}

      <div className="department-header-section">
        <div className="header-icon-wrapper">
          <FiShield size={32} />
        </div>
        <div className="header-title-group">
          <h1>Safety Department</h1>
          <p>Manage safety compliance and documentation</p>
        </div>
      </div>

      <div className="department-stats-row">
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--warning-light)" }}>
            <FiPackage size={24} style={{ color: "var(--warning)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{pendingOrders}</div>
            <div className="stat-label">Pending Orders</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--success-light)" }}>
            <FiCheckCircle size={24} style={{ color: "var(--success)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{completedChecks}</div>
            <div className="stat-label">Completed Checks</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiClock size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{nearDeadline}</div>
            <div className="stat-label">Rechecks Due Soon</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming from Permission</h2>
          <span className="table-count-badge">{upperData.length} pending</span>
        </div>
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th className="col-work-order">Work Order</th>
                <th className="col-job-type">Job Type</th>
                <th className="col-section">Sub Section</th>
                <th className="col-permission">Permission No.</th>
                <th className="col-actions">Files</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {upperData.length > 0 ? (
                upperData.map((record) => (
                  <tr key={record.work_order_id}>
                    <td className="col-work-order">
                      <span className="font-semibold">{record.work_order_id}</span>
                    </td>
                    <td className="col-job-type">{record.job_type}</td>
                    <td className="col-section">{record.sub_section || "-"}</td>
                    <td className="col-permission">{record.permission_number}</td>
                    <td className="col-actions">
                      <div className="action-buttons-group">
                        {record.file_path && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/safety/Safety1_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download work files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        {record.survey_file_path && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/safety/Safety2_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download survey files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        {record.Document && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/safety/Safety3_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download permission files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="col-actions">
                      <button
                        className="action-btn action-btn-primary"
                        onClick={() => handleAddData(record)}
                        title="Start safety check"
                      >
                        <FiCheck size={14} />
                        <span>Start Check</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state-cell">
                    <div className="empty-state">
                      <FiShield size={48} />
                      <p>No incoming work orders</p>
                      <span>All permission orders have been processed</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Safety Processing</h2>
          <span className="table-count-badge">{lowerData.length} records</span>
        </div>

        <div className="safety-cards-list">
          {lowerData.length > 0 ? (
            lowerData.map((record) => (
              <div key={record.work_order_id} className="safety-work-card">
                <div className="work-card-header">
                  <div>
                    <h3>Work Order: {record.work_order_id}</h3>
                    <p className="work-subtitle">
                      {record.job_type} • {record.sub_section || "-"} • Permission: {record.permission_number}
                    </p>
                  </div>
                  <button
                    className="btn-expand"
                    onClick={() => setExpandedCard(expandedCard === record.work_order_id ? null : record.work_order_id)}
                  >
                    {expandedCard === record.work_order_id ? "Collapse" : "Expand"}
                  </button>
                </div>

                {record.site_rechecking_date && (
                  <div className="work-card-summary">
                    <div className="summary-item">
                      <span className="summary-label">Rechecking Date:</span>
                      <span className="summary-value">{new Date(record.site_rechecking_date).toLocaleDateString()}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Penalties:</span>
                      <span className="summary-value">${record.safety_penalties}</span>
                    </div>
                    <div className="summary-item">
                      <span className="summary-label">Remarks:</span>
                      <span className="summary-value">{record.remarks}</span>
                    </div>
                  </div>
                )}

                <div className="safety-checklist">
                  <h4>Safety Checklist</h4>
                  <div className="checklist-grid">
                    {safetyItems.map((item) => {
                      const isCompleted = record[item.completedKey] === 1;
                      return (
                        <div key={item.key} className={"checklist-item " + (isCompleted ? "completed" : "pending")}>
                          {isCompleted ? (
                            <FiCheckCircle size={20} className="icon-success" />
                          ) : (
                            <FiXCircle size={20} className="icon-pending" />
                          )}
                          <span>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {expandedCard === record.work_order_id && (
                  <div className="expanded-content">
                    <div className="upload-section">
                      <h4>Upload Safety Documents</h4>
                      <div className="upload-grid">
                        {safetyItems.map((item) => {
                          const isCompleted = record[item.completedKey] === 1;
                          const hasFiles = (uploadedFiles[item.key] || []).length > 0;

                          return (
                            <div key={item.key} className="upload-item">
                              <div className="upload-header">
                                <label className="upload-label">{item.label}</label>
                                {isCompleted && <span className="badge badge-success">Completed</span>}
                              </div>

                              {!isCompleted && (
                                <>
                                  <input
                                    type="file"
                                    multiple
                                    className="file-input"
                                    id={"file-" + item.key + "-" + record.work_order_id}
                                    onChange={(e) => handleFileUpload(item.key, e.target.files, record.work_order_id)}
                                    style={{ display: "none" }}
                                  />
                                  <label
                                    htmlFor={"file-" + item.key + "-" + record.work_order_id}
                                    className="file-upload-label"
                                  >
                                    <FiUpload size={18} />
                                    <span>Choose Files</span>
                                  </label>

                                  {hasFiles && (
                                    <div className="file-list">
                                      {uploadedFiles[item.key].map((filePath, index) => (
                                        <div key={index} className="file-item">
                                          <span className="file-name">{filePath.split("/").pop()}</span>
                                          <button
                                            type="button"
                                            className="btn-remove-file"
                                            onClick={() => handleRemoveFile(item.key, index)}
                                          >
                                            <FiX size={16} />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}

                                  {hasFiles && (
                                    <button
                                      className="btn btn-primary btn-sm"
                                      onClick={() => handleSaveSafetyItem(item, record.work_order_id)}
                                    >
                                      <FiSave size={14} />
                                      Save {item.label}
                                    </button>
                                  )}
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {(!record.site_rechecking_date || !record.safety_penalties || !record.remarks) && (
                      <div className="additional-info-section">
                        <h4>Additional Information</h4>
                        <div className="form-grid">
                          {!record.site_rechecking_date && (
                            <div className="form-group">
                              <label className="form-label">
                                <FiCalendar size={16} />
                                <span>Site Rechecking Date</span>
                              </label>
                              <input
                                type="date"
                                className="form-input"
                                value={formData.siteRecheckingDate}
                                onChange={(e) => handleChange("siteRecheckingDate", e.target.value)}
                              />
                            </div>
                          )}

                          {!record.safety_penalties && (
                            <div className="form-group">
                              <label className="form-label">
                                <FiAlertTriangle size={16} />
                                <span>Safety Penalties ($)</span>
                              </label>
                              <input
                                type="number"
                                className="form-input"
                                placeholder="Enter penalty amount"
                                min="0"
                                value={formData.safetyPenalties}
                                onChange={(e) => handleChange("safetyPenalties", e.target.value)}
                              />
                            </div>
                          )}

                          {!record.remarks && (
                            <div className="form-group full-width">
                              <label className="form-label">
                                <FiFileText size={16} />
                                <span>Remarks</span>
                              </label>
                              <textarea
                                className="form-textarea"
                                placeholder="Enter safety inspection remarks"
                                rows="3"
                                value={formData.remarks}
                                onChange={(e) => handleChange("remarks", e.target.value)}
                              ></textarea>
                            </div>
                          )}

                          <button
                            className="btn btn-success"
                            disabled={
                              (!record.site_rechecking_date && !formData.siteRecheckingDate) ||
                              (!record.safety_penalties && !formData.safetyPenalties) ||
                              (!record.remarks && !formData.remarks)
                            }
                            onClick={() => handleSaveData(record.work_order_id)}
                          >
                            <FiSave size={16} />
                            Save All Data
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="empty-state">
              <FiShield size={48} />
              <p>No safety records found</p>
              <span>Start processing incoming permission orders</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SafetyDepartment;
