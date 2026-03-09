import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiFileText, FiUpload, FiDownload, FiX, FiSave, FiPlus, FiClock, FiCheckCircle, FiPackage } from "react-icons/fi";
import "./DrawingDepartment.css";
import "../styles/professional-department.css";

const processDrawingsData = (data) => {
  const today = new Date();
  return data.map((record) => {
    if (record.d_created_at && record.workexe_created_at) {
      const workCreatedAt = new Date(record.workexe_created_at);
      const surveyCreatedAt = new Date(record.d_created_at);
      const deadline = new Date(workCreatedAt);
      deadline.setDate(deadline.getDate() + 2);

      let statusColor = '';
      let deliveryStatus = 'On Time';

      if (surveyCreatedAt > deadline) {
        statusColor = 'red';
        deliveryStatus = 'Delayed';
      } else if (surveyCreatedAt < deadline) {
        statusColor = 'green';
        deliveryStatus = 'On Time';
      } else if ((deadline - today) / (1000 * 60 * 60 * 24) <= 1) {
        statusColor = 'yellow';
        deliveryStatus = 'Near Deadline';
      }

      return { ...record, deadline, statusColor, delivery_status: deliveryStatus };
    }
    return record;
  });
};

const DrawingDepartment = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    work_order_id: "",
    drawing: [],
  });
  const [fileInputs, setFileInputs] = useState([0]); // Start with one file input


  // // Fetch data from the backend
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const [comingResponse, permissionResponse] = await Promise.all([
  //         axios.get("https://constructionproject-production.up.railway.app/api/drawing-department/drawingdep-coming"),
  //         axios.get("https://constructionproject-production.up.railway.app/api/drawing-department/drawing-data"),
  //       ]);
  //       setUpperData(comingResponse.data || []);
  //       setLowerData(permissionResponse.data || []);
  //     } catch (error) {
  //       console.error("Error fetching data:", error);
  //     }
  //   };
  //   fetchData();
  // }, []);
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [comingResponse, permissionResponse] = await Promise.all([
          axios.get("https://constructionproject-production.up.railway.app/api/drawing-department/drawingdep-coming"),
          axios.get("https://constructionproject-production.up.railway.app/api/drawing-department/drawing-data"),
        ]);
  
        
        const updatedData = processDrawingsData(permissionResponse.data);

        setLowerData(updatedData);
        setUpperData(comingResponse.data || []);
  
        // ✅ Ensure `updatedData` is not empty before updating backend
        if (updatedData.length > 0) {
          console.log("Updating delivery statuses in backend...");
  
          await Promise.all(updatedData.map(async (record) => {
            if (record.work_order_id && record.delivery_status) {
              try {
                const response = await axios.put("https://constructionproject-production.up.railway.app/api/drawing-department/update-ddelivery-status", {
                  work_order_id: record.work_order_id,
                  delivery_status: record.delivery_status,
                });
                console.log("Update response:", response.data);
              } catch (error) {
                console.error("Error updating delivery status:", error.response?.data || error);
              }
            }
          }));
        } else {
          console.warn("No records to update in the backend.");
        }
  
        // Filter alerts for work orders nearing or past deadlines
        const urgentOrders = updatedData.filter((record) => record.statusColor !== "");
  
        if (urgentOrders.length > 0) {
          console.log(`Warning: ${urgentOrders.length} work orders are close to or past their deadline.`);
        }
      } catch (error) {
        console.error("Error fetching survey data:", error);
      }
    };
  
    fetchData();
  }, []); // ✅ Keep dependency array empty to prevent infinite loops

  const handleAddData = (record) => {
    console.log("Add Data Clicked:", record);
    setFormData({ ...formData, work_order_id: record.work_order_id});
    setShowForm(true);
  };

  const handleFileUpload = (e, index) => {
    const files = Array.from(e.target.files);
    setFormData((prevData) => {
      const newDrawings = [...prevData.drawing];
      newDrawings[index] = files[0]; // Only allow one file per input
      return { ...prevData, drawing: newDrawings };
    });
  };
  
     const refreshDrawingData = async () => {
        try {
          const [comingResponse, permissionResponse] = await Promise.all([
            axios.get("https://constructionproject-production.up.railway.app/api/drawing-department/drawingdep-coming"),
            axios.get("https://constructionproject-production.up.railway.app/api/drawing-department/drawing-data"),
          ]);
      
          const updatedData = processDrawingsData(permissionResponse.data);
      
          setUpperData(comingResponse.data || []);
          setLowerData(updatedData);
        } catch (error) {
          console.error("Error refreshing survey data:", error);
        }
      };
  
      const handleSave = async (e) => {
        e.preventDefault();
      
        if (!formData.drawing || formData.drawing.length === 0) {
          alert('Please upload at least one drawing file.');
          return;
        }
      
        try {
          const formDataWithFile = new FormData();
          formDataWithFile.append('work_order_id', formData.work_order_id);
      
          // Append each selected file
          formData.drawing.forEach((file) => {
            formDataWithFile.append('drawing', file); // field name matches backend
          });
      
          const response = await axios.post(
            'https://constructionproject-production.up.railway.app/api/drawing-department/upload-and-save-drawingdocument',
            formDataWithFile,
            { headers: { 'Content-Type': 'multipart/form-data' } }
          );
      
          if (response.data.success) {
            alert('Files uploaded and data saved successfully');
      
            await refreshDrawingData();
            setFormData({
              work_order_id: '',
              drawing: [],
            });
            setShowForm(false);
          } else {
            alert('Failed to upload the files');
          }
        } catch (error) {
          console.error('Error uploading files and saving data:', error);
          alert('Failed to upload files and save data. Please try again.');
        }
      };
      
  
  
  
  // Update Remaining Days Automatically
  useEffect(() => {
    const updateRemainingDays = () => {
      const today = new Date();
      const updatedData = lowerData.map((record) => {
        const endDate = new Date(record.end_date);
        const remainingDays = Math.max(
          Math.ceil((endDate - today) / (1000 * 60 * 60 * 24)),
          0
        );
        return { ...record, remaining_days: remainingDays };
      });
      setLowerData(updatedData);
    };

    const interval = setInterval(updateRemainingDays, 24 * 60 * 60 * 1000); // Update every day
    updateRemainingDays(); // Initial calculation

    return () => clearInterval(interval); // Cleanup interval
  }, [lowerData]);



  
  

  const removeFile = (index) => {
    setFormData((prevData) => {
      const newDrawings = [...prevData.drawing];
      newDrawings.splice(index, 1);
      return { ...prevData, drawing: newDrawings };
    });
  };
  
  const pendingOrders = upperData.length;
  const completedDrawings = lowerData.filter((r) => r.drawing).length;
  const within2Days = lowerData.filter((r) => {
    if (r.workexe_created_at) {
      const workDate = new Date(r.workexe_created_at);
      const deadline = new Date(workDate);
      deadline.setDate(deadline.getDate() + 2);
      const today = new Date();
      return (deadline - today) / (1000 * 60 * 60 * 24) <= 2;
    }
    return false;
  }).length;

  return (
    <div className="professional-department-container">
      <div className="department-header-section">
        <div className="header-icon-wrapper">
          <FiFileText size={32} />
        </div>
        <div className="header-title-group">
          <h1>Drawing Department</h1>
          <p>Drawing document management with 2-day deadline tracking</p>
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
            <div className="stat-value">{completedDrawings}</div>
            <div className="stat-label">Completed Drawings</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiClock size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{within2Days}</div>
            <div className="stat-label">2-Day Deadline</div>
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
                      {(record.file_path || record.survey_file_path) ? (
                        <a 
                          href={"https://constructionproject-production.up.railway.app/api/drawing-department/drawing_download/" + record.work_order_id}
                          download
                          className="action-btn action-btn-download"
                          title="Download files"
                        >
                          <FiDownload size={14} />
                        </a>
                      ) : (
                        <span className="text-muted">No files</span>
                      )}
                    </td>
                    <td className="col-actions">
                      <button
                        className="action-btn action-btn-primary"
                        onClick={() => handleAddData(record)}
                        title="Add drawing"
                      >
                        <FiUpload size={14} />
                        <span>Add Drawing</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-state-cell">
                    <div className="empty-state">
                      <FiFileText size={48} />
                      <p>No incoming work orders</p>
                      <span>All work execution orders have been processed</span>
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
          <h2>Drawing Records</h2>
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
                  <th className="col-status">Drawing Status</th>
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
                    <td className="col-status">
                      {record.drawing ? (
                        <FiCheckCircle size={20} className="icon-success" />
                      ) : (
                        <FiX size={20} className="icon-pending" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiFileText size={48} />
              <p>No drawing records found</p>
              <span>Start processing incoming work execution orders</span>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="professional-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Drawing Data</h2>
              <button className="modal-close-btn" onClick={() => setShowForm(false)}>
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
                  <span>Upload Drawings</span>
                </label>
                {fileInputs.map((_, index) => (
                  <div key={index} className="file-input-row" style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                    <input
                      type="file"
                      onChange={(e) => handleFileUpload(e, index)}
                      className="form-input"
                      style={{ flex: 1 }}
                    />
                    {index === fileInputs.length - 1 && (
                      <button
                        type="button"
                        onClick={() => setFileInputs((prev) => [...prev, prev.length])}
                        className="action-btn action-btn-primary"
                        style={{ minWidth: "40px", padding: "8px" }}
                      >
                        <FiPlus size={16} />
                      </button>
                    )}
                  </div>
                ))}
                
                {formData.drawing.length > 0 && (
                  <div className="file-list">
                    {formData.drawing.map((file, index) => (
                      <div key={index} className="file-item">
                        <FiFileText size={16} />
                        <span className="file-name">{file.name}</span>
                        <button
                          type="button"
                          className="file-remove-btn"
                          onClick={() => removeFile(index)}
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
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <FiSave size={16} />
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DrawingDepartment;
