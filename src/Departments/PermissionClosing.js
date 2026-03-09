import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiCalendar, FiFileText, FiSave, FiX, FiAlertCircle,
  FiDownload, FiUpload, FiCheck, FiCheckSquare, FiClipboard,
  FiCheckCircle, FiXCircle, FiEdit, FiDollarSign, FiClock, FiPackage
} from "react-icons/fi";
import "./PermissionClosing.css";
import "../styles/professional-department.css";

const processPermissionClosingData = (data) => {
  const today = new Date();
  return data.map((record) => {
    if (record.workexe_created_at && record.pc_created_at) {
      const workCreatedAt = new Date(record.workexe_created_at);
      const pcCreatedAt = new Date(record.pc_created_at);
      const deadline = new Date(workCreatedAt);
      deadline.setDate(deadline.getDate() + 10);

      let deliveryStatus = "On Time";

      if (pcCreatedAt > deadline) {
        deliveryStatus = "Delayed";
      } else if (pcCreatedAt < deadline) {
        deliveryStatus = "On Time";
      } else if ((deadline - today) / (1000 * 60 * 60 * 24) <= 1) {
        deliveryStatus = "Near Deadline";
      }

      return { ...record, deadline, delivery_status: deliveryStatus };
    }
    return record;
  });
};

const PermissionClosing = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [files2, setFiles2] = useState([]);
  const [formData, setFormData] = useState({
    work_order_id: "",
    permission_number: "",
    closing_date: "",
    penalty_reason: "",
    penalty_amount: "",
    isEditing: false,
  });

  const fetchPermissionClosingData = useCallback(async () => {
    setLoading(true);
    try {
      const [comingResponse, closingResponse] = await Promise.all([
        axios.get("https://constructionproject-production.up.railway.app/api/permission-closing/permissionclosing-coming"),
        axios.get("https://constructionproject-production.up.railway.app/api/permission-closing/PermissionClosing-data"),
      ]);

      const updatedData = processPermissionClosingData(closingResponse.data);
      setUpperData(comingResponse.data || []);
      setLowerData(updatedData);
    } catch (error) {
      console.error("Error fetching permission closing data:", error);
      showNotification("Failed to fetch permission closing data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPermissionClosingData();
  }, [fetchPermissionClosingData]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddData = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      permission_number: record.permission_number,
      closing_date: "",
      penalty_reason: "",
      penalty_amount: "",
      isEditing: false,
    });
    setFiles([]);
    setFiles2([]);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      permission_number: record.permission_number,
      closing_date: record.closing_date || "",
      penalty_reason: record.penalty_reason || "",
      penalty_amount: record.penalty_amount || "",
      isEditing: true,
    });
    setFiles([]);
    setFiles2([]);
    setIsModalOpen(true);
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleWorkClosingFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  };

  const handleFinalClosingFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles2((prevFiles) => [...prevFiles, ...newFiles]);
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles((prevFiles) => prevFiles.filter((_, index) => index !== indexToRemove));
  };

  const handleRemoveFinalFile = (indexToRemove) => {
    setFiles2((prevFiles) => prevFiles.filter((_, index) => index !== indexToRemove));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.work_order_id || !formData.permission_number || !formData.closing_date) {
      showNotification("Please fill all required fields", "error");
      return;
    }

    if (!formData.isEditing && (files.length === 0 || files2.length === 0)) {
      showNotification("Please upload both work closing and final closing certificates", "error");
      return;
    }

    const formDataWithFile = new FormData();
    formDataWithFile.append("work_order_id", formData.work_order_id);
    formDataWithFile.append("permission_number", formData.permission_number);
    formDataWithFile.append("closing_date", formData.closing_date);
    formDataWithFile.append("penalty_reason", formData.penalty_reason || "");
    formDataWithFile.append("penalty_amount", formData.penalty_amount || "");

    files.forEach((file) => {
      formDataWithFile.append("work_closing_certificate", file);
    });

    files2.forEach((file) => {
      formDataWithFile.append("final_closing_certificate", file);
    });

    const url = formData.isEditing
      ? "https://constructionproject-production.up.railway.app/api/permission-closing/edit-permissionclosing/" + formData.work_order_id
      : "https://constructionproject-production.up.railway.app/api/permission-closing/upload-and-save-pcdocument";

    try {
      const response = formData.isEditing
        ? await axios.put(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.post(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } });

      if (response.status === 200) {
        showNotification(formData.isEditing ? "Record updated successfully" : "Data saved successfully", "success");
        await fetchPermissionClosingData();
        setFormData({
          work_order_id: "",
          permission_number: "",
          closing_date: "",
          penalty_reason: "",
          penalty_amount: "",
          isEditing: false,
        });
        setFiles([]);
        setFiles2([]);
        setIsModalOpen(false);
      }
    } catch (error) {
      console.error("Save error:", error);
      showNotification("An error occurred while saving data", "error");
    }
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading permission closing data...</p>
        </div>
      </div>
    );
  }

  const pendingOrders = upperData.length;
  const completedClosures = lowerData.filter((r) => 
    r.work_closing_certificate_completed && r.final_closing_certificate_completed
  ).length;
  const pendingCertificates = lowerData.filter((r) => 
    !r.work_closing_certificate_completed || !r.final_closing_certificate_completed
  ).length;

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
          <FiCheckSquare size={32} />
        </div>
        <div className="header-title-group">
          <h1>Permission Closing Department</h1>
          <p>Final permission closure and documentation</p>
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
            <div className="stat-value">{completedClosures}</div>
            <div className="stat-label">Completed Closures</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiClock size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{pendingCertificates}</div>
            <div className="stat-label">Pending Certificates</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming from Laboratory</h2>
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
                        {[
                          { label: "Work", key: "file_path", id: "permissionclosing1_download" },
                          { label: "Survey", key: "survey_file_path", id: "permissionclosing2_download" },
                          { label: "Permission", key: "Document", id: "permissionclosing3_download" },
                          { label: "Safety", key: "safety_signs", id: "permissionclosing4_download" },
                          { label: "Work Exe", key: "exe_asphalt", id: "permissionclosing10_download" },
                          { label: "Lab", key: "lab_asphalt", id: "permissionclosing16_download" },
                        ].map((item) => (
                          record[item.key] && (
                            <a
                              key={item.id}
                              href={"https://constructionproject-production.up.railway.app/api/permission-closing/" + item.id + "/" + record.work_order_id}
                              download
                              className="action-btn action-btn-download"
                              title={"Download " + item.label + " files"}
                            >
                              <FiDownload size={14} />
                            </a>
                          )
                        ))}
                      </div>
                    </td>
                    <td className="col-actions">
                      <button
                        className="action-btn action-btn-primary"
                        onClick={() => handleAddData(record)}
                        title="Start closing"
                      >
                        <FiCheck size={14} />
                        <span>Start Closing</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state-cell">
                    <div className="empty-state">
                      <FiCheckSquare size={48} />
                      <p>No incoming work orders</p>
                      <span>All laboratory orders have been processed</span>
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
          <h2>Permission Closing Records</h2>
          <span className="table-count-badge">{lowerData.length} records</span>
        </div>
        <div className="professional-table-wrapper">
          {lowerData.length > 0 ? (
            <table className="professional-table">
              <thead>
                <tr>
                  <th className="col-sr">Sr.No</th>
                  <th className="col-work-order">Work Order</th>
                  <th className="col-job-type">Job Type</th>
                  <th className="col-section">Sub Section</th>
                  <th className="col-permission">Permission No.</th>
                  <th className="col-date">Closing Date</th>
                  <th className="col-description">Penalty Reason</th>
                  <th className="col-amount">Penalty Amount</th>
                  <th className="col-status">Work Cert.</th>
                  <th className="col-status">Final Cert.</th>
                  <th className="col-actions">Action</th>
                </tr>
              </thead>
              <tbody>
                {lowerData.map((record, index) => (
                  <tr key={record.work_order_id}>
                    <td className="col-sr">{index + 1}</td>
                    <td className="col-work-order">
                      <span className="font-semibold">{record.work_order_id}</span>
                    </td>
                    <td className="col-job-type">{record.job_type}</td>
                    <td className="col-section">{record.sub_section || "-"}</td>
                    <td className="col-permission">{record.permission_number}</td>
                    <td className="col-date">{record.closing_date ? new Date(record.closing_date).toLocaleDateString() : "-"}</td>
                    <td className="col-description">{record.penalty_reason || "-"}</td>
                    <td className="col-amount">{record.penalty_amount ? "$" + record.penalty_amount : "-"}</td>
                    <td className="col-status">
                      {record.work_closing_certificate_completed ? (
                        <FiCheckCircle size={20} className="icon-success" />
                      ) : (
                        <FiXCircle size={20} className="icon-pending" />
                      )}
                    </td>
                    <td className="col-status">
                      {record.final_closing_certificate_completed ? (
                        <FiCheckCircle size={20} className="icon-success" />
                      ) : (
                        <FiXCircle size={20} className="icon-pending" />
                      )}
                    </td>
                    <td className="col-actions">
                      <button className="action-btn action-btn-edit" onClick={() => handleEdit(record)}>
                        <FiEdit size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiCheckSquare size={48} />
              <p>No permission closing records found</p>
              <span>Start processing incoming laboratory orders</span>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="professional-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{formData.isEditing ? "Edit Permission Closing" : "Add Permission Closing Data"}</h2>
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

              <div className="form-group">
                <label className="form-label">
                  <FiClipboard size={16} />
                  <span>Permission Number</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.permission_number}
                  readOnly
                  disabled
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiCalendar size={16} />
                  <span>Closing Date</span>
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.closing_date}
                  onChange={(e) => handleChange("closing_date", e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiAlertCircle size={16} />
                  <span>Penalty Reason</span>
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Enter penalty reason (if any)"
                  value={formData.penalty_reason}
                  onChange={(e) => handleChange("penalty_reason", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiDollarSign size={16} />
                  <span>Penalty Amount</span>
                </label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="Enter penalty amount (if any)"
                  value={formData.penalty_amount}
                  onChange={(e) => handleChange("penalty_amount", e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiUpload size={16} />
                  <span>Work Closing Certificate</span>
                </label>
                <input
                  type="file"
                  multiple
                  className="file-input"
                  id="work-closing-files"
                  onChange={handleWorkClosingFileChange}
                  style={{ display: "none" }}
                />
                <label htmlFor="work-closing-files" className="file-upload-btn">
                  <FiUpload size={18} />
                  <span>Choose Files</span>
                </label>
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

              <div className="form-group">
                <label className="form-label">
                  <FiUpload size={16} />
                  <span>Final Closing Certificate</span>
                </label>
                <input
                  type="file"
                  multiple
                  className="file-input"
                  id="final-closing-files"
                  onChange={handleFinalClosingFileChange}
                  style={{ display: "none" }}
                />
                <label htmlFor="final-closing-files" className="file-upload-btn">
                  <FiUpload size={18} />
                  <span>Choose Files</span>
                </label>
                {files2.length > 0 && (
                  <div className="file-list">
                    {files2.map((file, index) => (
                      <div key={index} className="file-item">
                        <FiFileText size={16} />
                        <span className="file-name">{file.name}</span>
                        <button
                          type="button"
                          className="file-remove-btn"
                          onClick={() => handleRemoveFinalFile(index)}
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
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <FiSave size={16} />
                  {formData.isEditing ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionClosing;
