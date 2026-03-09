import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  FiFileText, FiSave, FiX, FiAlertCircle,
  FiDownload, FiUpload, FiCheck, FiActivity,
  FiCheckCircle, FiXCircle, FiClock, FiPackage
} from "react-icons/fi";
import "./Laboratory.css";
import "../styles/professional-department.css";

const processLabData = (data) => {
  const today = new Date();
  return data.map((record) => {
    if (record.safety_created_at && record.workexe_created_at) {
      const workCreatedAt = new Date(record.safety_created_at);
      const labCreatedAt = new Date(record.workexe_created_at);
      const deadline = new Date(workCreatedAt);
      deadline.setDate(deadline.getDate() + 5);

      let deliveryStatus = "On Time";

      if (labCreatedAt > deadline) {
        deliveryStatus = "Delayed";
      } else if (labCreatedAt < deadline) {
        deliveryStatus = "On Time";
      } else if ((deadline - today) / (1000 * 60 * 60 * 24) <= 1) {
        deliveryStatus = "Near Deadline";
      }

      return { ...record, deadline, delivery_status: deliveryStatus };
    }
    return record;
  });
};

const Laboratory = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [remarkFormData, setRemarkFormData] = useState({ remark: "" });

  const testingItems = [
    { label: "Asphalt Testing", key: "asphalt", completedKey: "asphalt_completed" },
    { label: "Milling Testing", key: "milling", completedKey: "milling_completed" },
    { label: "Concrete Testing", key: "concrete", completedKey: "concrete_completed" },
    { label: "Sand Testing", key: "sand", completedKey: "sand_completed" },
    { label: "Cable Lying Testing", key: "cable_lying", completedKey: "cable_lying_completed" },
  ];

  const fetchLaboratoryData = async () => {
    setLoading(true);
    try {
      const [comingResponse, labResponse] = await Promise.all([
        axios.get("https://constructionproject-production.up.railway.app/api/Laboratory/Laboratory-coming"),
        axios.get("https://constructionproject-production.up.railway.app/api/Laboratory/Laboratory-data"),
      ]);

      const processedData = processLabData(labResponse.data);
      setUpperData(comingResponse.data || []);
      setLowerData(processedData);

      if (processedData.length > 0) {
        await Promise.all(
          processedData.map(async (record) => {
            if (record.work_order_id && record.delivery_status) {
              try {
                await axios.put("https://constructionproject-production.up.railway.app/api/Laboratory/update-wedelivery-status", {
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
      console.error("Error fetching laboratory data:", error);
      showNotification("Failed to fetch laboratory data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLaboratoryData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddData = async (record) => {
    try {
      const dataToSave = {
        work_order_id: record.work_order_id,
        permission_number: record.permission_number,
        asphalt_completed: false,
        milling_completed: false,
        concrete_completed: false,
        sand_completed: false,
        cable_lying_completed: false,
      };

      const response = await axios.post(
        "https://constructionproject-production.up.railway.app/api/Laboratory/save-Laboratory-workorder",
        dataToSave
      );

      if (response.status === 200) {
        showNotification("Work order added successfully!", "success");
        await fetchLaboratoryData();
      }
    } catch (error) {
      console.error("Error saving data:", error);
      showNotification("Failed to save data. Please try again.", "error");
    }
  };

  const handleFileUpload = async (fieldName, files) => {
    if (!files || files.length === 0) return;

    const formDataWithFiles = new FormData();

    for (let i = 0; i < files.length; i++) {
      formDataWithFiles.append("file", files[i]);
    }

    try {
      const response = await axios.post(
        "https://constructionproject-production.up.railway.app/api/Laboratory/upload-Laboratory-file/" + fieldName,
        formDataWithFiles,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setUploadedFiles((prev) => ({
        ...prev,
        [fieldName]: [
          ...(prev[fieldName] || []),
          ...(response.data.filePaths || []),
        ],
      }));

      showNotification("Files uploaded successfully!", "success");
    } catch (error) {
      console.error("Error uploading files:", error);
      showNotification("Failed to upload files. Please try again.", "error");
    }
  };

  const handleRemoveFile = (key, index) => {
    setUploadedFiles((prev) => {
      const updated = [...(prev[key] || [])];
      updated.splice(index, 1);
      return { ...prev, [key]: updated };
    });
  };

  const handleSaveTestingItem = async (item, workOrderId) => {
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
      if (item.key === "asphalt") endpoint = "save-labasphalt";
      else if (item.key === "milling") endpoint = "save-labmilling";
      else if (item.key === "concrete") endpoint = "save-labconcrete";
      else if (item.key === "sand") endpoint = "save-labsand";
      else if (item.key === "cable_lying") endpoint = "save-labcable_lying";

      await axios.post("https://constructionproject-production.up.railway.app/api/Laboratory/" + endpoint, dataToSend);

      showNotification(item.label + " saved successfully!", "success");
      await fetchLaboratoryData();

      setUploadedFiles((prev) => ({ ...prev, [item.key]: [] }));
    } catch (error) {
      console.error("Error saving field:", error);
      showNotification("Error saving " + item.label, "error");
    }
  };

  const handleRemarkChange = (value) => {
    setRemarkFormData({ remark: value });
  };

  const handleSaveRemainingData = async (workOrderId) => {
    try {
      if (!workOrderId) {
        showNotification("Work Order ID is missing!", "error");
        return;
      }

      const dataToSend = {
        remark: remarkFormData.remark,
        work_order_id: workOrderId,
      };

      await axios.post(
        "https://constructionproject-production.up.railway.app/api/Laboratory/save-labremainingdata",
        dataToSend
      );

      showNotification("Remarks saved successfully!", "success");
      await fetchLaboratoryData();

      setRemarkFormData({ remark: "" });
    } catch (error) {
      console.error("Error saving data:", error);
      showNotification("Error saving remarks: " + (error.response?.data || error.message), "error");
    }
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading laboratory data...</p>
        </div>
      </div>
    );
  }

  const pendingOrders = upperData.length;
  const completedTests = lowerData.filter((r) => 
    r.asphalt_testing_completed && r.milling_testing_completed && 
    r.concrete_testing_completed && r.sand_testing_completed && r.cable_lying_testing_completed
  ).length;
  const nearDeadline = lowerData.filter((r) => {
    if (!r.receiving_date) return false;
    const receiveDate = new Date(r.receiving_date);
    const deadline = new Date(receiveDate);
    deadline.setDate(deadline.getDate() + 5);
    const today = new Date();
    const daysLeft = Math.ceil((deadline - today) / (1000 * 60 * 60 * 24));
    return daysLeft <= 2 && daysLeft >= 0;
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
          <FiActivity size={32} />
        </div>
        <div className="header-title-group">
          <h1>Laboratory Department</h1>
          <p>Material testing and quality assurance</p>
        </div>
      </div>

      <div className="department-stats-row">
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--warning-light)" }}>
            <FiPackage size={24} style={{ color: "var(--warning)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{pendingOrders}</div>
            <div className="stat-label">Pending Tests</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--success-light)" }}>
            <FiCheckCircle size={24} style={{ color: "var(--success)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{completedTests}</div>
            <div className="stat-label">Completed Tests</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiClock size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{nearDeadline}</div>
            <div className="stat-label">5-Day Deadline</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming from Work Execution</h2>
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
                            href={"https://constructionproject-production.up.railway.app/api/Laboratory/lab1_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download work files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        {record.survey_file_path && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/Laboratory/lab2_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download survey files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        {record.Document && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/Laboratory/lab3_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download permission files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        {record.safety_signs && (
                          <a
                            href={"https://constructionproject-production.up.railway.app/api/Laboratory/lab4_download/" + record.work_order_id}
                            download
                            className="action-btn action-btn-download"
                            title="Download safety files"
                          >
                            <FiDownload size={14} />
                          </a>
                        )}
                        <a
                          href={"https://constructionproject-production.up.railway.app/api/Laboratory/lab_download/" + record.work_order_id}
                          download
                          className="action-btn action-btn-download"
                          title="Download execution files"
                        >
                          <FiDownload size={14} />
                        </a>
                      </div>
                    </td>
                    <td className="col-actions">
                      <button
                        className="action-btn action-btn-primary"
                        onClick={() => handleAddData(record)}
                        title="Start testing"
                      >
                        <FiCheck size={14} />
                        <span>Start Testing</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state-cell">
                    <div className="empty-state">
                      <FiActivity size={48} />
                      <p>No incoming work orders</p>
                      <span>All execution orders have been processed</span>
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
          <h2>Laboratory Testing Processing</h2>
          <span className="table-count-badge">{lowerData.length} records</span>
        </div>

        <div className="laboratory-cards-list">
          {lowerData.length > 0 ? (
            lowerData.map((record) => (
              <div key={record.work_order_id} className="laboratory-work-card">
                <div className="work-card-header">
                  <div>
                    <h3>Work Order: {record.work_order_id}</h3>
                    <p className="work-subtitle">
                      {record.job_type} • {record.sub_section || "-"} • Permission: {record.permission_number}
                    </p>
                  </div>
                  <button
                    className="btn-expand"
                    onClick={() =>
                      setExpandedCard(expandedCard === record.work_order_id ? null : record.work_order_id)
                    }
                  >
                    {expandedCard === record.work_order_id ? "Collapse" : "Expand"}
                  </button>
                </div>

                <div className="work-card-summary">
                  <div className="summary-item">
                    <span className="summary-label">Receiving Date:</span>
                    <span className="summary-value">
                      {record.receiving_date ? new Date(record.receiving_date).toLocaleDateString() : "-"}
                    </span>
                  </div>
                  <div className="summary-item">
                    <span className="summary-label">User Type:</span>
                    <span className="summary-value">{record.user_type}</span>
                  </div>
                  {record.user_type !== "MMC" && (
                    <div className="summary-item">
                      <span className="summary-label">Contractor:</span>
                      <span className="summary-value">{record.Contractor_name}</span>
                    </div>
                  )}
                </div>

                <div className="testing-checklist">
                  <h4>Testing Checklist</h4>
                  <div className="checklist-grid">
                    {testingItems.map((item) => {
                      const isCompleted = record[item.completedKey] === 1;
                      return (
                        <div
                          key={item.key}
                          className={"checklist-item " + (isCompleted ? "completed" : "pending")}
                        >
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
                      <h4>Upload Test Results</h4>
                      <div className="upload-grid">
                        {testingItems.map((item) => {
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
                                    onChange={(e) => handleFileUpload(item.key, e.target.files)}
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
                                      onClick={() => handleSaveTestingItem(item, record.work_order_id)}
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

                    {!record.remark && (
                      <div className="remarks-section">
                        <h4>Laboratory Remarks</h4>
                        <div className="form-group">
                          <label className="form-label">
                            <FiFileText size={16} />
                            <span>Remarks</span>
                          </label>
                          <textarea
                            className="form-textarea"
                            placeholder="Enter laboratory testing remarks and notes"
                            rows="3"
                            value={remarkFormData.remark}
                            onChange={(e) => handleRemarkChange(e.target.value)}
                          ></textarea>
                        </div>
                        <button
                          className="btn btn-success"
                          disabled={!remarkFormData.remark}
                          onClick={() => handleSaveRemainingData(record.work_order_id)}
                        >
                          <FiSave size={16} />
                          Save Remarks
                        </button>
                      </div>
                    )}

                    {record.remark && (
                      <div className="remarks-display">
                        <h4>Laboratory Remarks</h4>
                        <div className="remark-content">
                          <FiFileText size={20} />
                          <p>{record.remark}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="empty-state">
              <FiActivity size={48} />
              <p>No laboratory testing records found</p>
              <span>Start processing incoming execution orders</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Laboratory;
