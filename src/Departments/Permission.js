import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiCalendar, FiFileText, FiSave, FiX, FiEdit,
  FiAlertCircle, FiDownload, FiUpload, FiCheck, FiHash, FiClock, FiPackage
} from "react-icons/fi";
import "./Permission.css";
import "../styles/professional-department.css";

const processPermissionData = (data) => {
  const today = new Date();
  return data.map((record) => {
    if (record.survey_created_at && record.permission_created_at) {
      const workCreatedAt = new Date(record.survey_created_at);
      const surveyCreatedAt = new Date(record.permission_created_at);
      const deadline = new Date(workCreatedAt);
      deadline.setDate(deadline.getDate() + 3);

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

const Permission = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    work_order_id: "",
    request_date: "",
    start_date: "",
    end_date: "",
    permission_number: "",
    isEditing: false,
  });
  const [formErrors, setFormErrors] = useState({});

  const fetchPermissionData = useCallback(async () => {
    setLoading(true);
    try {
      const [comingResponse, permissionResponse] = await Promise.all([
        axios.get("https://constructionproject-production.up.railway.app/api/permission/permission-coming"),
        axios.get("https://constructionproject-production.up.railway.app/api/permission/permission-data"),
      ]);

      const updatedData = processPermissionData(permissionResponse.data);
      setUpperData(comingResponse.data || []);
      setLowerData(updatedData);

      if (updatedData.length > 0) {
        await Promise.all(
          updatedData.map(async (record) => {
            if (record.work_order_id && record.delivery_status) {
              try {
                await axios.put("https://constructionproject-production.up.railway.app/api/permission/update-pdelivery-status", {
                  work_order_id: record.work_order_id,
                  delivery_status: record.delivery_status,
                });
              } catch (error) {
                console.error("Error updating delivery status:", error);
              }
            }
          })
        );
      }
    } catch (error) {
      console.error("Error fetching permission data:", error);
      showNotification("Failed to fetch permission data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissionData();
  }, [fetchPermissionData]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddData = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      job_type: record.job_type,
      sub_section: record.sub_section,
      request_date: "",
      start_date: "",
      end_date: "",
      permission_number: "",
      isEditing: false,
    });
    setFiles([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      job_type: record.job_type,
      sub_section: record.sub_section,
      request_date: record.request_date,
      start_date: record.start_date,
      end_date: record.end_date,
      permission_number: record.permission_number || "",
      isEditing: true,
    });
    setFiles([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (formErrors[field]) {
      setFormErrors({ ...formErrors, [field]: "" });
    }
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles((prevFiles) => prevFiles.filter((_, index) => index !== indexToRemove));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.permission_number) errors.permission_number = "Permission number is required";
    if (!formData.request_date) errors.request_date = "Request date is required";
    if (!formData.start_date) errors.start_date = "Start date is required";
    if (!formData.end_date) errors.end_date = "End date is required";
    if (files.length === 0 && !formData.isEditing) errors.files = "At least one document is required";

    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      if (end < start) {
        errors.end_date = "End date must be after start date";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification("Please fill out all required fields correctly", "error");
      return;
    }

    setIsSubmitting(true);

    const formDataWithFile = new FormData();

    for (let i = 0; i < files.length; i++) {
      formDataWithFile.append("Document", files[i]);
    }

    formDataWithFile.append("work_order_id", formData.work_order_id);
    formDataWithFile.append("permission_number", formData.permission_number);
    formDataWithFile.append("request_date", formData.request_date);
    formDataWithFile.append("start_date", formData.start_date);
    formDataWithFile.append("end_date", formData.end_date);

    const today = new Date();
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 2);

    let deliveryStatus = "on time";
    if (today > deadline) {
      deliveryStatus = "delayed";
    } else if ((deadline - today) / (1000 * 60 * 60 * 24) <= 1) {
      deliveryStatus = "nearing deadline";
    }

    formDataWithFile.append("delivery_status", deliveryStatus);

    const url = formData.isEditing
      ? "https://constructionproject-production.up.railway.app/api/permission/edit-permission/" + formData.work_order_id
      : "https://constructionproject-production.up.railway.app/api/permission/upload-and-save-pdocument";

    try {
      const response = formData.isEditing
        ? await axios.put(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.post(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } });

      if (response.status === 200) {
        showNotification(formData.isEditing ? "Permission updated successfully!" : "Permission data saved successfully!", "success");
        await fetchPermissionData();
        setIsModalOpen(false);
        setFormData({});
        setFiles([]);
      }
    } catch (error) {
      console.error("Error saving permission data:", error);
      showNotification("Error saving data. Try again!", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return "-";
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + " " + (diffDays === 1 ? "day" : "days");
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading permission data...</p>
        </div>
      </div>
    );
  }

  const pendingOrders = upperData.length;
  const completedPermissions = lowerData.filter((r) => r.Document_complete).length;
  const nearDeadline = lowerData.filter((r) => {
    if (!r.end_date) return false;
    const endDate = new Date(r.end_date);
    const today = new Date();
    const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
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
          <FiFileText size={32} />
        </div>
        <div className="header-title-group">
          <h1>Permission Department</h1>
          <p>Manage permission requests and validity periods</p>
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
            <FiCheck size={24} style={{ color: "var(--success)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{completedPermissions}</div>
            <div className="stat-label">Complete Documents</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiClock size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{nearDeadline}</div>
            <div className="stat-label">Expiring Soon</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming from Survey</h2>
          <span className="table-count-badge">{upperData.length} pending</span>
        </div>
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th className="col-work-order">Work Order</th>
                <th className="col-job-type">Job Type</th>
                <th className="col-section">Sub Section</th>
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
                    <td className="col-actions">
                      <div className="action-buttons-group">
                        {record.file_path && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/permission/permission1_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download work files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        {record.survey_file_path && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/permission/permission2_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download survey files"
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
                        title="Add permission"
                      >
                        <FiCheck size={14} />
                        <span>Add Permission</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state-cell">
                    <div className="empty-state">
                      <FiFileText size={48} />
                      <p>No incoming work orders</p>
                      <span>All survey orders have been processed</span>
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
          <h2>Permission Records</h2>
          <span className="table-count-badge">{lowerData.length} records</span>
        </div>
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th className="col-sr">Sr.No.</th>
                <th className="col-work-order">Work Order</th>
                <th className="col-job-type">Job Type</th>
                <th className="col-section">Sub Section</th>
                <th className="col-permission">Permission No.</th>
                <th className="col-date">Request Date</th>
                <th className="col-date">Start Date</th>
                <th className="col-date">End Date</th>
                <th className="col-duration">Duration</th>
                <th className="col-status">Document Status</th>
                <th className="col-actions">Action</th>
              </tr>
            </thead>
            <tbody>
              {lowerData.length > 0 ? (
                lowerData.map((record, index) => (
                  <tr key={record.work_order_id}>
                    <td className="col-sr">{index + 1}</td>
                    <td className="col-work-order">
                      <span className="font-semibold">{record.work_order_id}</span>
                    </td>
                    <td className="col-job-type">{record.job_type}</td>
                    <td className="col-section">{record.sub_section || "-"}</td>
                    <td className="col-permission">{record.permission_number}</td>
                    <td className="col-date">{new Date(record.request_date).toLocaleDateString()}</td>
                    <td className="col-date">{new Date(record.start_date).toLocaleDateString()}</td>
                    <td className="col-date">{new Date(record.end_date).toLocaleDateString()}</td>
                    <td className="col-duration">{calculateDuration(record.start_date, record.end_date)}</td>
                    <td className="col-status">
                      <span className={"status-badge " + (record.Document_complete ? "status-success" : "status-warning")}>
                        {record.Document_complete ? "Complete" : "Pending"}
                      </span>
                    </td>
                    <td className="col-actions">
                      <button
                        className="action-btn action-btn-edit"
                        onClick={() => handleEdit(record)}
                        title="Edit permission"
                      >
                        <FiEdit size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11" className="empty-state-cell">
                    <div className="empty-state">
                      <FiFileText size={48} />
                      <p>No permission records found</p>
                      <span>Process incoming survey orders to create records</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="professional-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{formData.isEditing ? "Edit Permission Data" : "Add Permission Data"}</h2>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="modal-body">
              <div className="form-group">
                <label className="form-label">
                  <FiFileText size={16} />
                  <span>Work Order Number</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.work_order_id}
                  readOnly
                  disabled
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Job Type</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.job_type}
                    readOnly
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Sub Section</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.sub_section || "-"}
                    readOnly
                    disabled
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiHash size={16} />
                  <span>Permission Number</span>
                </label>
                <input
                  type="text"
                  className={"form-input" + (formErrors.permission_number ? " error" : "")}
                  placeholder="Enter permission number"
                  value={formData.permission_number}
                  onChange={(e) => handleChange("permission_number", e.target.value)}
                />
                {formErrors.permission_number && <span className="error-message">{formErrors.permission_number}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiCalendar size={16} />
                  <span>Request Date</span>
                </label>
                <input
                  type="date"
                  className={"form-input" + (formErrors.request_date ? " error" : "")}
                  value={formData.request_date}
                  onChange={(e) => handleChange("request_date", e.target.value)}
                />
                {formErrors.request_date && <span className="error-message">{formErrors.request_date}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    <FiCalendar size={16} />
                    <span>Start Date</span>
                  </label>
                  <input
                    type="date"
                    className={"form-input" + (formErrors.start_date ? " error" : "")}
                    value={formData.start_date}
                    onChange={(e) => handleChange("start_date", e.target.value)}
                  />
                  {formErrors.start_date && <span className="error-message">{formErrors.start_date}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <FiCalendar size={16} />
                    <span>End Date</span>
                  </label>
                  <input
                    type="date"
                    className={"form-input" + (formErrors.end_date ? " error" : "")}
                    value={formData.end_date}
                    onChange={(e) => handleChange("end_date", e.target.value)}
                  />
                  {formErrors.end_date && <span className="error-message">{formErrors.end_date}</span>}
                </div>
              </div>

              {formData.start_date && formData.end_date && (
                <div className="duration-display">
                  <FiCalendar size={16} />
                  <span>Duration: {calculateDuration(formData.start_date, formData.end_date)}</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">
                  <FiUpload size={16} />
                  <span>Permission Documents</span>
                </label>
                <input
                  type="file"
                  multiple
                  className="file-input"
                  id="permission-file-upload"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
                <label htmlFor="permission-file-upload" className="file-upload-btn">
                  <FiUpload size={18} />
                  <span>Choose Files</span>
                </label>
                {formErrors.files && <span className="error-message">{formErrors.files}</span>}

                {files.length > 0 && (
                  <div className="file-list">
                    {files.map((file, index) => (
                      <div key={index} className="file-item">
                        <FiFileText size={16} />
                        <span className="file-name">{file.name}</span>
                        <button
                          type="button"
                          className="file-remove-btn"
                          onClick={() => handleRemoveFile(index)}
                        >
                          <FiX size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <div className="loading-spinner-small"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FiSave size={16} />
                      <span>{formData.isEditing ? "Update" : "Save"}</span>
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

export default Permission;
