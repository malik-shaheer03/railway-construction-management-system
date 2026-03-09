import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FiSave, FiX, FiCalendar, FiDollarSign, FiFileText,
  FiUpload, FiDownload, FiEdit, FiTrash, FiAlertCircle,
  FiClock, FiPackage, FiMapPin, FiCheckCircle
} from "react-icons/fi";
import "./WorkRecieving.css";
import "../styles/professional-department.css";

const processWorkReceivingData = (data) => {
  const today = new Date();
  return data.map((item) => {
    if (item.created_at) {
      const createdAt = new Date(item.created_at);
      const deadline = new Date(createdAt);
      deadline.setDate(deadline.getDate() + 1);

      let statusColor = "";
      let deliveryStatus = "on time";

      if (item.current_department === "Work Receiving") {
        if (today > deadline) {
          deliveryStatus = "delayed";
        }
      }

      return { ...item, deadline, statusColor, delivery_status: deliveryStatus };
    }
    return item;
  });
};

const WorkRecieving = () => {
  const initialFormData = {
    jobType: "",
    subSection: "",
    workOrderList: "",
    receivingDate: "",
    endDate: "",
    estimatedValue: "",
    remarks: "",
    workOrderId: null,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [files, setFiles] = useState([]);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    fetchWorkReceivingData();
    const interval = setInterval(() => {
      fetchWorkReceivingData();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchWorkReceivingData = async () => {
    try {
      const response = await axios.get("https://constructionproject-production.up.railway.app/api/work_receiving");
      const updatedData = processWorkReceivingData(response.data);
      setData(updatedData);
    } catch (error) {
      console.error("Error fetching work receiving data:", error);
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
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
    const isSubSectionRequired = !(formData.jobType === "New Meters" || formData.jobType === "Emergency UG");

    if (!formData.jobType) errors.jobType = "Job type is required";
    if (isSubSectionRequired && !formData.subSection) errors.subSection = "Sub section is required";
    if (!formData.workOrderList) errors.workOrderList = "Work order is required";
    if (!formData.receivingDate) errors.receivingDate = "Receiving date is required";
    if (!formData.endDate) errors.endDate = "End date is required";
    if (!formData.estimatedValue) errors.estimatedValue = "Estimated value is required";
    if (!formData.remarks) errors.remarks = "Remarks are required";
    if (files.length === 0 && !formData.workOrderId) errors.files = "At least one file is required";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      showNotification("Please fill out all required fields", "error");
      return;
    }

    setIsSubmitting(true);

    const formDataWithFile = new FormData();

    for (let i = 0; i < files.length; i++) {
      formDataWithFile.append("file_path", files[i]);
    }

    const today = new Date();
    const deadline = new Date(formData.receivingDate);
    deadline.setDate(deadline.getDate() + 2);

    let deliveryStatus = "on time";
    const daysDiff = (deadline - today) / (1000 * 60 * 60 * 24);

    if (daysDiff < 0) {
      deliveryStatus = "delayed";
    } else if (daysDiff <= 1) {
      deliveryStatus = "nearing deadline";
    }

    formDataWithFile.append("delivery_status", deliveryStatus);
    formDataWithFile.append("jobType", formData.jobType);
    formDataWithFile.append("subSection", formData.subSection);
    formDataWithFile.append("workOrderList", formData.workOrderList);
    formDataWithFile.append("receivingDate", formData.receivingDate);
    formDataWithFile.append("endDate", formData.endDate);
    formDataWithFile.append("estimatedValue", formData.estimatedValue);
    formDataWithFile.append("remarks", formData.remarks);
    formDataWithFile.append("current_department", formData.current_department || "Work Receiving");

    try {
      const url = formData.workOrderId
        ? "https://constructionproject-production.up.railway.app/api/edit-work-receiving/" + formData.workOrderId
        : "https://constructionproject-production.up.railway.app/api/save-work_receiving";

      const method = formData.workOrderId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        body: formDataWithFile,
      });

      const message = await response.text();

      if (message.includes("Duplicate entry")) {
        showNotification("Work Order already exists!", "error");
      } else if (message.includes("Successfully created") || message.includes("updated successfully")) {
        showNotification(formData.workOrderId ? "Work Order updated successfully!" : "Work Order created successfully!", "success");
        await fetchWorkReceivingData();
        setFormData(initialFormData);
        setFiles([]);
        setFormErrors({});
      } else {
        showNotification(message, "info");
      }
    } catch (error) {
      console.error("Error saving data:", error);
      showNotification("Error saving data. Try again!", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setFormData({
      workOrderList: item.work_order_id,
      jobType: item.job_type,
      subSection: item.sub_section,
      receivingDate: item.receiving_date,
      endDate: item.end_date,
      estimatedValue: item.estimated_value,
      remarks: item.remarks,
      current_department: item.current_department,
      delivery_status: item.delivery_status || "",
      workOrderId: item.work_order_id,
    });
    setFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this work order?")) {
      return;
    }

    try {
      await fetch("https://constructionproject-production.up.railway.app/api/delete-work-receiving/" + id, {
        method: "DELETE",
      });
      showNotification("Work Order deleted successfully!", "success");
      await fetchWorkReceivingData();
    } catch (error) {
      showNotification("Failed to delete work order.", "error");
    }
  };

  const handleCancel = () => {
    setFormData(initialFormData);
    setFiles([]);
    setFormErrors({});
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading work orders...</p>
        </div>
      </div>
    );
  }

  const totalOrders = data.length;
  const onTimeOrders = data.filter((item) => item.delivery_status === "on time").length;
  const delayedOrders = data.filter((item) => item.delivery_status === "delayed").length;
  const nearingDeadline = data.filter((item) => item.delivery_status === "nearing deadline").length;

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
          <FiPackage size={32} />
        </div>
        <div className="header-title-group">
          <h1>Work Receiving Department</h1>
          <p>Create and manage incoming work orders with 1-day deadline tracking</p>
        </div>
      </div>

      <div className="department-stats-row">
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--info-light)" }}>
            <FiPackage size={24} style={{ color: "var(--info)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{totalOrders}</div>
            <div className="stat-label">Total Work Orders</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--success-light)" }}>
            <FiCheckCircle size={24} style={{ color: "var(--success)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{onTimeOrders}</div>
            <div className="stat-label">On Time</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--warning-light)" }}>
            <FiClock size={24} style={{ color: "var(--warning)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{nearingDeadline}</div>
            <div className="stat-label">Nearing Deadline</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiAlertCircle size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{delayedOrders}</div>
            <div className="stat-label">Delayed</div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>{formData.workOrderId ? "Edit Work Order" : "Create New Work Order"}</h2>
          {formData.workOrderId && (
            <button className="action-btn action-btn-secondary" onClick={handleCancel}>
              <FiX size={16} />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        <div className="professional-form-card">
          <form className="modal-body">
            <div className="form-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
              <div className="form-group">
                <label className="form-label">
                  <FiPackage size={16} />
                  <span>Job Type <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <select
                  className={"form-select" + (formErrors.jobType ? " error" : "")}
                  value={formData.jobType}
                  onChange={(e) => handleChange("jobType", e.target.value)}
                >
                  <option value="">Select job type...</option>
                  <option value="Extension">Extension</option>
                  <option value="Emergency UG">Emergency UG</option>
                  <option value="New Meters">New Meters</option>
                  <option value="Projects">Projects</option>
                </select>
                {formErrors.jobType && <span className="error-message">{formErrors.jobType}</span>}
              </div>

              {formData.jobType !== "New Meters" && formData.jobType !== "Emergency UG" && (
                <div className="form-group">
                  <label className="form-label">
                    <FiMapPin size={16} />
                    <span>Sub Section <span style={{ color: "var(--danger)" }}>*</span></span>
                  </label>
                  <select
                    className={"form-select" + (formErrors.subSection ? " error" : "")}
                    value={formData.subSection}
                    onChange={(e) => handleChange("subSection", e.target.value)}
                  >
                    <option value="">Select sub section...</option>
                    <option value="Overhead">Overhead</option>
                    <option value="Underground">Underground</option>
                  </select>
                  {formErrors.subSection && <span className="error-message">{formErrors.subSection}</span>}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">
                  <FiFileText size={16} />
                  <span>Work Order Number <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <input
                  type="text"
                  className={"form-input" + (formErrors.workOrderList ? " error" : "")}
                  placeholder="Enter work order number"
                  value={formData.workOrderList}
                  onChange={(e) => handleChange("workOrderList", e.target.value)}
                />
                {formErrors.workOrderList && <span className="error-message">{formErrors.workOrderList}</span>}
              </div>
            </div>

            <div className="form-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
              <div className="form-group">
                <label className="form-label">
                  <FiCalendar size={16} />
                  <span>Receiving Date <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <input
                  type="date"
                  className={"form-input" + (formErrors.receivingDate ? " error" : "")}
                  value={formData.receivingDate}
                  onChange={(e) => handleChange("receivingDate", e.target.value)}
                />
                {formErrors.receivingDate && <span className="error-message">{formErrors.receivingDate}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiClock size={16} />
                  <span>End Date <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <input
                  type="date"
                  className={"form-input" + (formErrors.endDate ? " error" : "")}
                  value={formData.endDate}
                  onChange={(e) => handleChange("endDate", e.target.value)}
                />
                {formErrors.endDate && <span className="error-message">{formErrors.endDate}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <FiDollarSign size={16} />
                  <span>Estimated Value <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <input
                  type="number"
                  className={"form-input" + (formErrors.estimatedValue ? " error" : "")}
                  placeholder="Enter estimated value"
                  value={formData.estimatedValue}
                  onChange={(e) => handleChange("estimatedValue", e.target.value)}
                />
                {formErrors.estimatedValue && <span className="error-message">{formErrors.estimatedValue}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <FiFileText size={16} />
                <span>Remarks <span style={{ color: "var(--danger)" }}>*</span></span>
              </label>
              <textarea
                className={"form-textarea" + (formErrors.remarks ? " error" : "")}
                placeholder="Enter remarks or additional notes"
                rows="3"
                value={formData.remarks}
                onChange={(e) => handleChange("remarks", e.target.value)}
              ></textarea>
              {formErrors.remarks && <span className="error-message">{formErrors.remarks}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">
                <FiUpload size={16} />
                <span>Attachments {!formData.workOrderId && <span style={{ color: "var(--danger)" }}>*</span>}</span>
              </label>
              <input
                type="file"
                multiple
                className="file-input"
                id="file-upload"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
              <label htmlFor="file-upload" className="file-upload-btn">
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

            <div className="modal-footer" style={{ marginTop: "24px" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleCancel}
                disabled={isSubmitting}
              >
                Reset
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleSave}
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
                    <span>{formData.workOrderId ? "Update Order" : "Save Order"}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Table Section with Proper Scrolling */}
      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Work Orders Records</h2>
          <span className="table-count-badge">{data.length} records</span>
        </div>

        <div className="professional-table-wrapper" style={{ overflowX: "auto", overflowY: "auto", maxHeight: "600px" }}>
          {data.length > 0 ? (
            <table className="professional-table" style={{ minWidth: "1200px" }}>
              <thead style={{ position: "sticky", top: 0, background: "var(--gray-50)", zIndex: 10 }}>
                <tr>
                  <th className="col-sr" style={{ minWidth: "60px" }}>Sr.No</th>
                  <th className="col-work-order" style={{ minWidth: "150px" }}>Work Order ID</th>
                  <th className="col-job-type" style={{ minWidth: "130px" }}>Job Type</th>
                  <th className="col-section" style={{ minWidth: "120px" }}>Sub Section</th>
                  <th className="col-date" style={{ minWidth: "130px" }}>Receiving Date</th>
                  <th className="col-date" style={{ minWidth: "120px" }}>End Date</th>
                  <th className="col-amount" style={{ minWidth: "120px" }}>Est. Value</th>
                  <th className="col-description" style={{ minWidth: "200px" }}>Remarks</th>
                  <th className="col-status" style={{ minWidth: "120px" }}>Status</th>
                  <th className="col-actions" style={{ minWidth: "100px" }}>Files</th>
                  <th className="col-actions" style={{ minWidth: "120px", position: "sticky", right: 0, background: "var(--gray-50)" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.map((item, index) => (
                  <tr key={item.work_order_id}>
                    <td className="col-sr">{index + 1}</td>
                    <td className="col-work-order">
                      <span className="font-semibold">{item.work_order_id}</span>
                    </td>
                    <td className="col-job-type">{item.job_type}</td>
                    <td className="col-section">{item.sub_section || "-"}</td>
                    <td className="col-date">{new Date(item.receiving_date).toLocaleDateString()}</td>
                    <td className="col-date">{new Date(item.end_date).toLocaleDateString()}</td>
                    <td className="col-amount">{item.estimated_value}</td>
                    <td className="col-description" style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={item.remarks}>
                      {item.remarks}
                    </td>
                    <td className="col-status">
                      {item.delivery_status === "on time" && (
                        <span className="status-badge status-success">
                          <FiCheckCircle size={14} />
                          On Time
                        </span>
                      )}
                      {item.delivery_status === "nearing deadline" && (
                        <span className="status-badge status-warning">
                          <FiClock size={14} />
                          Near Deadline
                        </span>
                      )}
                      {item.delivery_status === "delayed" && (
                        <span className="status-badge status-danger">
                          <FiAlertCircle size={14} />
                          Delayed
                        </span>
                      )}
                    </td>
                    <td className="col-actions">
                      {item.file_path ? (
                        <a
                          href={"https://constructionproject-production.up.railway.app/api/download/" + item.work_order_id}
                          download
                          className="action-btn action-btn-download"
                          title="Download files"
                        >
                          <FiDownload size={14} />
                        </a>
                      ) : (
                        <span className="text-muted">No file</span>
                      )}
                    </td>
                    <td className="col-actions" style={{ position: "sticky", right: 0, background: "white" }}>
                      <div style={{ display: "flex", gap: "4px", justifyContent: "center" }}>
                        <button
                          className="action-btn action-btn-edit"
                          onClick={() => handleEdit(item)}
                          title="Edit work order"
                        >
                          <FiEdit size={14} />
                        </button>
                        <button
                          className="action-btn action-btn-delete"
                          onClick={() => handleDelete(item.work_order_id)}
                          title="Delete work order"
                        >
                          <FiTrash size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiFileText size={48} />
              <p>No work orders found</p>
              <span>Create your first work order using the form above</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkRecieving;
