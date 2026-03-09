import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiFileText, FiSave, FiX, FiAlertCircle,
  FiDownload, FiUpload, FiCheck, FiCheckCircle, FiFlag,
  FiXCircle, FiEdit, FiPackage, FiClock
} from "react-icons/fi";
import "./WorkClosing.css";
import "../styles/professional-department.css";

const processWorkClosingData = (data) => {
  const today = new Date();
  return data.map((record) => {
    const wcCreatedAt = record.wc_created_at ? new Date(record.wc_created_at) : null;
    const pcCreatedAt = record.pc_created_at ? new Date(record.pc_created_at) : null;

    if (wcCreatedAt && pcCreatedAt) {
      const deadline = new Date(pcCreatedAt);
      deadline.setDate(deadline.getDate() + 2);

      let deliveryStatus = "On Time";

      if (wcCreatedAt > deadline) {
        deliveryStatus = "Delayed";
      } else if ((deadline - today) / (1000 * 60 * 60 * 24) <= 1) {
        deliveryStatus = "Near Deadline";
      } else {
        deliveryStatus = "On Time";
      }

      return { ...record, deadline, delivery_status: deliveryStatus };
    }

    return { ...record, delivery_status: "Not Enough Info" };
  });
};

const WorkClosing = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    work_order_id: "",
    isEditing: false,
  });

  const fetchWorkClosingData = useCallback(async () => {
    setLoading(true);
    try {
      const [comingResponse, closingResponse] = await Promise.all([
        axios.get("https://constructionproject-production.up.railway.app/api/work-closing/workclosing-coming"),
        axios.get("https://constructionproject-production.up.railway.app/api/work-closing/workClosing-data"),
      ]);

      const updatedData = processWorkClosingData(closingResponse.data);
      setUpperData(comingResponse.data || []);
      setLowerData(updatedData);

      if (updatedData.length > 0) {
        await Promise.all(
          updatedData.map(async (record) => {
            if (record.work_order_id && record.delivery_status) {
              try {
                await axios.put("https://constructionproject-production.up.railway.app/api/work-closing/update-wcdelivery-status", {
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
      console.error("Error fetching work closing data:", error);
      showNotification("Failed to fetch work closing data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkClosingData();
  }, [fetchWorkClosingData]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddData = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      isEditing: false,
    });
    setFiles([]);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      isEditing: true,
    });
    setFiles([]);
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles((prevFiles) => prevFiles.filter((_, index) => index !== indexToRemove));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.work_order_id) {
      showNotification("Work Order ID is missing!", "error");
      return;
    }

    if (files.length === 0) {
      showNotification("Please select at least one file", "error");
      return;
    }

    const formDataWithFile = new FormData();
    formDataWithFile.append("work_order_id", formData.work_order_id);

    files.forEach((file) => {
      formDataWithFile.append("mubahisa", file);
    });

    const url = formData.isEditing
      ? "https://constructionproject-production.up.railway.app/api/work-closing/edit-workclosing/" + formData.work_order_id
      : "https://constructionproject-production.up.railway.app/api/work-closing/upload-and-save-wcdocument";

    try {
      const response = formData.isEditing
        ? await axios.put(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.post(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } });

      if (response.status === 200) {
        showNotification(formData.isEditing ? "Record updated successfully" : "Data saved successfully", "success");
        await fetchWorkClosingData();
        setFormData({
          work_order_id: "",
          isEditing: false,
        });
        setFiles([]);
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
          <p>Loading work closing data...</p>
        </div>
      </div>
    );
  }

  const pendingOrders = upperData.length;
  const completedClosures = lowerData.filter((r) => r.mubahisa).length;
  const pendingMubahisa = lowerData.filter((r) => !r.mubahisa).length;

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
          <FiFlag size={32} />
        </div>
        <div className="header-title-group">
          <h1>Work Closing Department</h1>
          <p>Final work closure and project completion</p>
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
            <div className="stat-value">{pendingMubahisa}</div>
            <div className="stat-label">Pending Mubahisa</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming from Permission Closing</h2>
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
                    <td className="col-job-type">{record.job_type || record.eam_job_type}</td>
                    <td className="col-section">{record.sub_section || record.eam_sub_section || "-"}</td>
                    <td className="col-actions">
                      <div className="action-buttons-group">
                        {(record.job_type === "Cabinet" || record.job_type === "Meter") ? (
                          record.file_path && (
                            <a
                              href={"https://constructionproject-production.up.railway.app/api/work-closing/workclosing2_download/" + record.work_order_id}
                              download
                              className="action-btn action-btn-download"
                              title="Download E&M files"
                            >
                              <FiDownload size={14} />
                            </a>
                          )
                        ) : (
                          <>
                            {[
                              { label: "Work", key: "file_path", id: "workclosing1_download" },
                              { label: "Survey", key: "survey_file_path", id: "workclosing3_download" },
                              { label: "Permission", key: "Document", id: "workclosing4_download" },
                              { label: "Safety", key: "safety_signs", id: "workclosing5_download" },
                              { label: "Work Exe", key: "asphalt", id: "workclosing11_download" },
                              { label: "Work Cert", key: "work_closing_certificate", id: "workclosing23_download" },
                              { label: "Final Cert", key: "final_closing_certificate", id: "workclosing24_download" },
                            ].map((item) => (
                              record[item.key] && (
                                <a
                                  key={item.id}
                                  href={"https://constructionproject-production.up.railway.app/api/work-closing/" + item.id + "/" + record.work_order_id}
                                  download
                                  className="action-btn action-btn-download"
                                  title={"Download " + item.label + " files"}
                                >
                                  <FiDownload size={14} />
                                </a>
                              )
                            ))}
                          </>
                        )}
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
                  <td colSpan="5" className="empty-state-cell">
                    <div className="empty-state">
                      <FiFlag size={48} />
                      <p>No incoming work orders</p>
                      <span>All permission closing orders have been processed</span>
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
          <h2>Work Closing Records</h2>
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
                  <th className="col-status">Mubahisa</th>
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
                    <td className="col-job-type">{record.job_type || record.eam_job_type}</td>
                    <td className="col-section">{record.sub_section || record.eam_sub_section || "-"}</td>
                    <td className="col-status">
                      {record.mubahisa ? (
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
              <FiFlag size={48} />
              <p>No work closing records found</p>
              <span>Start processing incoming permission closing orders</span>
            </div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <div className="professional-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{formData.isEditing ? "Edit Work Closing" : "Add Work Closing Data"}</h2>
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
                  <FiUpload size={16} />
                  <span>Mubahisa Documents</span>
                </label>
                <input
                  type="file"
                  multiple
                  className="file-input"
                  id="mubahisa-files"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                />
                <label htmlFor="mubahisa-files" className="file-upload-btn">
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

export default WorkClosing;
