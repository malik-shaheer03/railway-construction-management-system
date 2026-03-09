import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
  FiAlertCircle, FiFileText, FiSave, FiX, FiEdit,
  FiDownload, FiUpload, FiCheck
} from "react-icons/fi";
import "../styles/professional-department.css";
import "./EmergencyMaintainence.css";

const EmergencyMaintainence = () => {
  const [incomingOrders, setIncomingOrders] = useState([]);
  const [emergencyData, setEmergencyData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    workOrderList: "",
    jobType: "",
    subSection: "",
    receivingDate: "",
    endDate: "",
    estimatedValue: "",
    remarks: "",
    isEditing: false,
  });
  const [formErrors, setFormErrors] = useState({});

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const fetchEmergencyData = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all emergency data
      const response = await axios.get("https://constructionproject-production.up.railway.app/api/EAM/e&m");
      setEmergencyData(response.data || []);
      
      // Get incoming work orders (work orders not yet in emergency table)
      const workReceivingResponse = await axios.get("https://constructionproject-production.up.railway.app/api/work-receiving/all");
      const emergencyWorkOrders = workReceivingResponse.data.filter(
        (order) => order.current_department === "Emergency & Maintainence"
      );
      setIncomingOrders(emergencyWorkOrders || []);
    } catch (error) {
      console.error("Error fetching emergency data:", error);
      showNotification("Failed to fetch emergency data", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmergencyData();
  }, [fetchEmergencyData]);

  const handleAddData = (record) => {
    setFormData({
      workOrderList: record.work_order_id,
      jobType: record.job_type,
      subSection: record.sub_section,
      receivingDate: record.receiving_date ? record.receiving_date.split("T")[0] : "",
      endDate: "",
      estimatedValue: "",
      remarks: "",
      isEditing: false,
    });
    setFiles([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleEditData = (record) => {
    setFormData({
      workOrderList: record.work_order_id,
      jobType: record.job_type,
      subSection: record.sub_section,
      receivingDate: record.receiving_date ? record.receiving_date.split("T")[0] : "",
      endDate: record.end_date ? record.end_date.split("T")[0] : "",
      estimatedValue: record.estimated_value || "",
      remarks: record.remarks || "",
      isEditing: true,
    });
    setFiles([]);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.receivingDate) errors.receivingDate = "Receiving date is required";
    if (!formData.endDate) errors.endDate = "End date is required";
    if (!formData.estimatedValue) errors.estimatedValue = "Estimated value is required";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    const formDataToSend = new FormData();
    
    formDataToSend.append("workOrderList", formData.workOrderList);
    formDataToSend.append("jobType", formData.jobType);
    formDataToSend.append("subSection", formData.subSection);
    formDataToSend.append("receivingDate", formData.receivingDate);
    formDataToSend.append("endDate", formData.endDate);
    formDataToSend.append("estimatedValue", formData.estimatedValue);
    formDataToSend.append("remarks", formData.remarks);

    files.forEach((file) => {
      formDataToSend.append("file_path", file);
    });

    try {
      if (formData.isEditing) {
        await axios.put(
          `https://constructionproject-production.up.railway.app/api/EAM/edit-emergency-maintainence/${formData.workOrderList}`,
          formDataToSend,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        showNotification("Emergency record updated successfully", "success");
      } else {
        await axios.post(
          "https://constructionproject-production.up.railway.app/api/EAM/save-emergency_and_maintainence",
          formDataToSend,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        showNotification("Emergency record added successfully", "success");
      }
      
      setIsModalOpen(false);
      fetchEmergencyData();
    } catch (error) {
      console.error("Error submitting emergency data:", error);
      showNotification(
        formData.isEditing ? "Failed to update record" : "Failed to add record",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="department-loading">
          <div className="loading-spinner"></div>
          <p>Loading emergency data...</p>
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

      {/* Header */}
      <div className="department-header-section">
        <div className="department-header-content">
          <div className="department-title-group">
            <div className="header-icon-wrapper">
              <FiAlertCircle size={32} />
            </div>
            <div className="department-title-text">
              <h1>Emergency & Maintenance</h1>
              <p>Manage urgent work orders and maintenance requests</p>
            </div>
          </div>
        </div>
      </div>

      {/* Incoming Orders Table */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming Emergency Orders ({incomingOrders.length})</h2>
        </div>
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th>Work Order</th>
                <th>Job Type</th>
                <th>Sub Section</th>
                <th>Files</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {incomingOrders.length > 0 ? (
                incomingOrders.map((record) => (
                  <tr key={record.work_order_id}>
                    <td><strong>{record.work_order_id}</strong></td>
                    <td>{record.job_type}</td>
                    <td>{record.sub_section || "-"}</td>
                    <td>
                      {record.file_path ? (
                        <a
                          href={`https://constructionproject-production.up.railway.app/api/EAM/api/em_download/${record.work_order_id}`}
                          download
                          className="action-btn download"
                        >
                          <FiDownload size={14} />
                          Download
                        </a>
                      ) : (
                        <span className="badge badge-neutral">No Files</span>
                      )}
                    </td>
                    <td>
                      <button className="action-btn" onClick={() => handleAddData(record)}>
                        <FiCheck size={14} />
                        Process Emergency
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5">
                    <div className="empty-state">
                      <FiAlertCircle size={48} />
                      <p>No Incoming Emergency Orders</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Emergency Records Table */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Emergency Records ({emergencyData.length})</h2>
        </div>
        <div className="professional-table-wrapper">
          <table className="professional-table">
            <thead>
              <tr>
                <th>Work Order</th>
                <th>Job Type</th>
                <th>Sub Section</th>
                <th>Receiving Date</th>
                <th>End Date</th>
                <th>Estimated Value</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {emergencyData.length > 0 ? (
                emergencyData.map((record) => (
                  <tr key={record.work_order_id}>
                    <td><strong>{record.work_order_id}</strong></td>
                    <td>{record.job_type}</td>
                    <td>{record.sub_section || "-"}</td>
                    <td>{record.receiving_date ? new Date(record.receiving_date).toLocaleDateString() : "-"}</td>
                    <td>{record.end_date ? new Date(record.end_date).toLocaleDateString() : "-"}</td>
                    <td>{record.estimated_value ? `Rs. ${parseFloat(record.estimated_value).toLocaleString()}` : "-"}</td>
                    <td>{record.remarks || "-"}</td>
                    <td>
                      <button className="action-btn edit" onClick={() => handleEditData(record)}>
                        <FiEdit size={14} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="empty-state">
                      <FiFileText size={48} />
                      <p>No Emergency Records</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{formData.isEditing ? "Edit Emergency Record" : "Add Emergency Record"}</h2>
              <button className="btn-close" onClick={() => setIsModalOpen(false)}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Work Order ID</label>
                  <input
                    type="text"
                    name="workOrderList"
                    value={formData.workOrderList}
                    readOnly
                    className="input-readonly"
                  />
                </div>

                <div className="form-group">
                  <label>Job Type</label>
                  <input
                    type="text"
                    name="jobType"
                    value={formData.jobType}
                    readOnly
                    className="input-readonly"
                  />
                </div>

                <div className="form-group">
                  <label>Sub Section</label>
                  <input
                    type="text"
                    name="subSection"
                    value={formData.subSection}
                    readOnly
                    className="input-readonly"
                  />
                </div>

                <div className="form-group">
                  <label>Receiving Date *</label>
                  <input
                    type="date"
                    name="receivingDate"
                    value={formData.receivingDate}
                    onChange={handleInputChange}
                    className={formErrors.receivingDate ? "input-error" : ""}
                  />
                  {formErrors.receivingDate && <span className="error-text">{formErrors.receivingDate}</span>}
                </div>

                <div className="form-group">
                  <label>End Date *</label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleInputChange}
                    className={formErrors.endDate ? "input-error" : ""}
                  />
                  {formErrors.endDate && <span className="error-text">{formErrors.endDate}</span>}
                </div>

                <div className="form-group">
                  <label>Estimated Value (Rs.) *</label>
                  <input
                    type="number"
                    name="estimatedValue"
                    value={formData.estimatedValue}
                    onChange={handleInputChange}
                    placeholder="Enter estimated value"
                    className={formErrors.estimatedValue ? "input-error" : ""}
                  />
                  {formErrors.estimatedValue && <span className="error-text">{formErrors.estimatedValue}</span>}
                </div>

                <div className="form-group full-width">
                  <label>Remarks</label>
                  <textarea
                    name="remarks"
                    value={formData.remarks}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Enter any additional remarks..."
                  />
                </div>

                <div className="form-group full-width">
                  <label>
                    <FiUpload size={16} />
                    Attach Files
                  </label>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  {files.length > 0 && (
                    <div className="file-list">
                      {files.map((file, idx) => (
                        <span key={idx} className="file-badge">{file.name}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsModalOpen(false)}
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
                      <div className="btn-spinner"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <FiSave size={16} />
                      {formData.isEditing ? "Update Record" : "Save Record"}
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

export default EmergencyMaintainence;
