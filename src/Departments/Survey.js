import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiMap, FiFileText, FiSave, FiX, FiEdit,
  FiAlertCircle, FiDownload, FiUpload, FiCheck, FiClock, FiPackage
} from "react-icons/fi";
import "../styles/professional-department.css";
import "./Survey.css";

const processSurveyData = (data) => {
  const today = new Date();
  return data.map((record) => {
    if (record.survey_created_at && record.created_at) {
      const workCreatedAt = new Date(record.created_at);
      const surveyCreatedAt = new Date(record.survey_created_at);
      const deadline = new Date(workCreatedAt);
      deadline.setDate(deadline.getDate() + 2);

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

const Survey = () => {
  const [incomingOrders, setIncomingOrders] = useState([]);
  const [surveyData, setSurveyData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    work_order_id: "",
    job_type: "",
    sub_section: "",
    handover_date: "",
    return_date: "",
    remark: "",
    isEditing: false,
  });
  const [formErrors, setFormErrors] = useState({});

  const fetchSurveyData = useCallback(async () => {
    setLoading(true);
    try {
      const [comingResponse, surveyResponse] = await Promise.all([
        axios.get("https://constructionproject-production.up.railway.app/api/survey/survey-coming"),
        axios.get("https://constructionproject-production.up.railway.app/api/survey/survey-data"),
      ]);

      const updatedData = processSurveyData(surveyResponse.data);
      setIncomingOrders(comingResponse.data || []);
      setSurveyData(updatedData);

      await Promise.all(
        updatedData.map(async (record) => {
          if (record.delivery_status) {
            try {
              await axios.put("https://constructionproject-production.up.railway.app/api/survey/update-delivery-status", {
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
      console.error("Error fetching survey data:", error);
      showNotification("Failed to fetch survey data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSurveyData();
  }, [fetchSurveyData]);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddData = (record) => {
    setFormData({
      work_order_id: record.work_order_id,
      job_type: record.job_type,
      sub_section: record.sub_section,
      handover_date: "",
      return_date: "",
      remark: "",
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
      handover_date: record.handover_date,
      return_date: record.return_date,
      remark: record.remark,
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

    if (!formData.handover_date) errors.handover_date = "Handover date is required";
    if (!formData.return_date) errors.return_date = "Return date is required";
    if (!formData.remark) errors.remark = "Remarks are required";
    if (files.length === 0 && !formData.isEditing) errors.files = "At least one file is required";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveData = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showNotification("Please fill out all required fields", "error");
      return;
    }

    setIsSubmitting(true);

    const formDataWithFile = new FormData();

    for (let i = 0; i < files.length; i++) {
      formDataWithFile.append("survey_file_path", files[i]);
    }

    formDataWithFile.append("work_order_id", formData.work_order_id);
    formDataWithFile.append("handover_date", formData.handover_date);
    formDataWithFile.append("return_date", formData.return_date);
    formDataWithFile.append("remark", formData.remark);

    const url = formData.isEditing
      ? "https://constructionproject-production.up.railway.app/api/survey/edit-survey/" + formData.work_order_id
      : "https://constructionproject-production.up.railway.app/api/survey/save-survey";

    try {
      const response = formData.isEditing
        ? await axios.put(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } })
        : await axios.post(url, formDataWithFile, { headers: { "Content-Type": "multipart/form-data" } });

      if (response.status === 200) {
        showNotification(formData.isEditing ? "Survey updated successfully!" : "Survey data saved successfully!", "success");
        await fetchSurveyData();
        setIsModalOpen(false);
        setFormData({});
        setFiles([]);
      }
    } catch (error) {
      console.error("Error saving survey data:", error);
      showNotification("Error saving data. Try again!", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p className="loading-text">Loading survey data...</p>
      </div>
    );
  }

  return (
    <div className="professional-department-container">
      {notification && (
        <div className={"notification-toast " + notification.type}>
          <FiAlertCircle size={20} />
          <span>{notification.message}</span>
          <button className="modal-close-btn" onClick={() => setNotification(null)}>
            <FiX size={18} />
          </button>
        </div>
      )}

      {/* Professional Header */}
      <div className="department-header-section">
        <div className="department-header-content">
          <div className="department-title-group">
            <div className="department-icon-wrapper">
              <FiMap size={28} />
            </div>
            <div className="department-title-text">
              <h1>Survey Department</h1>
              <p>Manage survey handover and return dates with 2-day deadline tracking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="department-stats-row">
        <div className="stat-card-mini">
          <div className="stat-card-mini-content">
            <div className="stat-card-mini-icon">
              <FiPackage size={20} />
            </div>
            <div className="stat-card-mini-text">
              <h3>{incomingOrders.length}</h3>
              <p>Pending Orders</p>
            </div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-card-mini-content">
            <div className="stat-card-mini-icon">
              <FiCheck size={20} />
            </div>
            <div className="stat-card-mini-text">
              <h3>{surveyData.length}</h3>
              <p>Completed Surveys</p>
            </div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-card-mini-content">
            <div className="stat-card-mini-icon">
              <FiClock size={20} />
            </div>
            <div className="stat-card-mini-text">
              <h3>2 Days</h3>
              <p>Deadline</p>
            </div>
          </div>
        </div>
      </div>

      {/* Incoming Orders Table */}
      <div className="department-table-section">
        <div className="table-header">
          <h2><FiPackage size={20} /> Incoming Work Orders</h2>
        </div>
        <div className="table-wrapper">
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
              {incomingOrders.length > 0 ? (
                incomingOrders.map((record) => (
                  <tr key={record.work_order_id}>
                    <td className="col-work-order"><strong>{record.work_order_id}</strong></td>
                    <td className="col-job-type">{record.job_type}</td>
                    <td className="col-section">{record.sub_section || "-"}</td>
                    <td className="col-actions">
                      {record.file_path ? (
                        <a
                          href={"https://constructionproject-production.up.railway.app/api/survey/survey_download/" + record.work_order_id}
                          download
                          className="action-btn download"
                        >
                          <FiDownload size={14} />
                          Download
                        </a>
                      ) : (
                        <span className="status-badge neutral">No Files</span>
                      )}
                    </td>
                    <td className="col-actions">
                      <button className="action-btn" onClick={() => handleAddData(record)}>
                        <FiCheck size={14} />
                        Add Survey
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    <div className="empty-state">
                      <div className="empty-state-icon"><FiFileText size={48} /></div>
                      <h3>No Incoming Orders</h3>
                      <p>All work orders have been processed</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Survey Records Table */}
      <div className="department-table-section" style={{ marginTop: "var(--space-6)" }}>
        <div className="table-header">
          <h2><FiFileText size={20} /> Survey Records ({surveyData.length})</h2>
        </div>
        <div className="table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th className="col-work-order">Work Order</th>
                <th className="col-job-type">Job Type</th>
                <th className="col-section">Sub Section</th>
                <th className="col-date">Handover Date</th>
                <th className="col-date">Return Date</th>
                <th className="col-description">Remarks</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {surveyData.length > 0 ? (
                surveyData.map((record) => (
                  <tr key={record.work_order_id}>
                    <td className="col-work-order"><strong>{record.work_order_id}</strong></td>
                    <td className="col-job-type">{record.job_type}</td>
                    <td className="col-section">{record.sub_section || "-"}</td>
                    <td className="col-date">{new Date(record.handover_date).toLocaleDateString()}</td>
                    <td className="col-date">{new Date(record.return_date).toLocaleDateString()}</td>
                    <td className="col-description">{record.remark}</td>
                    <td className="col-actions">
                      <button
                        className="action-btn edit"
                        onClick={() => handleEdit(record)}
                        title="Edit survey"
                      >
                        <FiEdit size={14} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <div className="empty-state-icon"><FiFileText size={48} /></div>
                      <h3>No Survey Records</h3>
                      <p>Process incoming work orders to create records</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Professional Modal */}
      {isModalOpen && (
        <div className="professional-modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                <FiFileText size={20} />
                {formData.isEditing ? "Edit Survey Data" : "Add Survey Data"}
              </h2>
              <button className="modal-close-btn" onClick={() => setIsModalOpen(false)}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveData}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Work Order Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.work_order_id}
                    readOnly
                    disabled
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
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

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
                  <div className="form-group">
                    <label className="form-label">Handover Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.handover_date}
                      onChange={(e) => handleChange("handover_date", e.target.value)}
                    />
                    {formErrors.handover_date && <span style={{ color: "var(--danger)", fontSize: "var(--text-xs)" }}>{formErrors.handover_date}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Return Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.return_date}
                      onChange={(e) => handleChange("return_date", e.target.value)}
                    />
                    {formErrors.return_date && <span style={{ color: "var(--danger)", fontSize: "var(--text-xs)" }}>{formErrors.return_date}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Remarks *</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Enter survey remarks"
                    rows="3"
                    value={formData.remark}
                    onChange={(e) => handleChange("remark", e.target.value)}
                  ></textarea>
                  {formErrors.remark && <span style={{ color: "var(--danger)", fontSize: "var(--text-xs)" }}>{formErrors.remark}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Survey Files</label>
                  <input
                    type="file"
                    multiple
                    id="survey-file-upload"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                  />
                  <label htmlFor="survey-file-upload" className="control-button" style={{ display: "inline-flex", cursor: "pointer" }}>
                    <FiUpload size={16} />
                    Choose Files
                  </label>
                  {formErrors.files && <span style={{ color: "var(--danger)", fontSize: "var(--text-xs)", display: "block", marginTop: "var(--space-2)" }}>{formErrors.files}</span>}

                  {files.length > 0 && (
                    <ul className="file-list">
                      {files.map((file, index) => (
                        <li key={index} className="file-item">
                          <span className="file-item-name">{file.name}</span>
                          <button
                            type="button"
                            className="file-remove-btn"
                            onClick={() => handleRemoveFile(index)}
                          >
                            <FiX size={16} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="control-button secondary"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button type="submit" className="control-button" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <div className="loading-spinner" style={{ width: "16px", height: "16px", borderWidth: "2px" }}></div>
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

export default Survey;
