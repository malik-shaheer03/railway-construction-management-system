import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiPackage, FiUpload, FiDownload, FiX, FiSave, FiPlus, FiCheckCircle, FiClock } from "react-icons/fi";
import "./StoreDepartment.css";
import "../styles/professional-department.css";



const StoreDepartment = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    work_order_id: "",
    material_return: [],
    material_receiving: [],
    material_pending: [],
   
  });

  // Fetch data from the backend
  // useEffect(() => {
  //   const fetchData = async () => {
  //     try {
  //       const [comingResponse, permissionResponse] = await Promise.all([
  //         axios.get("https://constructionproject-production.up.railway.app/api/store/gisdepstore-coming"),
  //         axios.get("https://constructionproject-production.up.railway.app/api/store/store-data"),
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
          axios.get("https://constructionproject-production.up.railway.app/api/store/gisdepstore-coming"),
          axios.get("https://constructionproject-production.up.railway.app/api/store/store-data"),
        ]);
  
        console.log("Coming Response:", comingResponse.data);
        console.log("Permission Response:", permissionResponse.data);
  
        setUpperData(comingResponse.data || []);
        setLowerData(permissionResponse.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
  
    fetchData();
  }, []);
//  eep dependency array empty to prevent infinite loops

  const handleAddData = (record) => {
    console.log("Add Data Clicked:", record);
    setFormData({ ...formData, work_order_id: record.work_order_id});
    setShowForm(true);
  };

  const handleFileUpload = (e, category, index) => {
    const files = Array.from(e.target.files);
    setFormData((prevData) => {
      const updatedCategoryFiles = [...prevData[category]];
      updatedCategoryFiles[index] = files[0]; // store one file per field
      return {
        ...prevData,
        [category]: updatedCategoryFiles,
      };
    });
  };
  const handleAddFileField = (category) => {
    setFormData((prevData) => ({
      ...prevData,
      [category]: [...prevData[category], ""],
    }));
  };
    
  
  const handleSave = async (e) => {
    e.preventDefault();
  
    const { material_return, material_receiving, material_pending, work_order_id } = formData;
  
    if (!material_return?.length || !material_receiving?.length || !material_pending?.length) {
      alert('Please select all required files.');
      return;
    }
  
    try {
      const formDataWithFile = new FormData();
      formDataWithFile.append('work_order_id', work_order_id);
  
      material_return.filter(Boolean).forEach(file => {
        formDataWithFile.append('material_return', file);
      });
      material_receiving.filter(Boolean).forEach(file => {
        formDataWithFile.append('material_receiving', file);
      });
      material_pending.filter(Boolean).forEach(file => {
        formDataWithFile.append('material_pending', file);
      });
      
  
      const response = await axios.post(
        'https://constructionproject-production.up.railway.app/api/store/upload-and-save-storedocument',
        formDataWithFile,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
  
      if (response.data.success) {
        alert('Files uploaded and data saved successfully');
        setShowForm(false);
        setFormData({
          work_order_id: "",
          material_return: [],
          material_receiving: [],
          material_pending: [],
        });
  
        // Refresh data
        const [comingResponse, permissionResponse] = await Promise.all([
          axios.get("https://constructionproject-production.up.railway.app/api/store/gisdepstore-coming"),
          axios.get("https://constructionproject-production.up.railway.app/api/store/store-data"),
        ]);
        setUpperData(comingResponse.data || []);
        setLowerData(permissionResponse.data || []);
      } else {
        alert('Failed to upload files');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload. Please try again.');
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
  const handleRemoveFileField = (category, index) => {
    setFormData((prevData) => {
      const updatedFiles = [...prevData[category]];
      updatedFiles.splice(index, 1); // Remove file at index
      return {
        ...prevData,
        [category]: updatedFiles,
      };
    });
  };
  


  
  

  const pendingOrders = upperData.length;
  const returnMaterials = lowerData.filter((r) => r.material_return).length;
  const receivingMaterials = lowerData.filter((r) => r.material_receiving).length;
  const pendingMaterials = lowerData.filter((r) => r.material_pending).length;

  return (
    <div className="professional-department-container">
      <div className="department-header-section">
        <div className="header-icon-wrapper">
          <FiPackage size={32} />
        </div>
        <div className="header-title-group">
          <h1>Store Department</h1>
          <p>Material management and inventory tracking</p>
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
          <div className="stat-icon" style={{ background: "var(--danger-light)" }}>
            <FiX size={24} style={{ color: "var(--danger)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{returnMaterials}</div>
            <div className="stat-label">Return Materials</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--success-light)" }}>
            <FiCheckCircle size={24} style={{ color: "var(--success)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{receivingMaterials}</div>
            <div className="stat-label">Receiving Materials</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--info-light)" }}>
            <FiClock size={24} style={{ color: "var(--info)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{pendingMaterials}</div>
            <div className="stat-label">Pending Materials</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Incoming from GIS</h2>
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
                      {record.file_path ? (
                        <a 
                          href={"https://constructionproject-production.up.railway.app/api/store/store_download/" + record.work_order_id}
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
                        title="Add store data"
                      >
                        <FiUpload size={14} />
                        <span>Add Store Data</span>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="empty-state-cell">
                    <div className="empty-state">
                      <FiPackage size={48} />
                      <p>No incoming work orders</p>
                      <span>All GIS department orders have been processed</span>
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
          <h2>Store Records</h2>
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
                  <th className="col-status">Return</th>
                  <th className="col-status">Receiving</th>
                  <th className="col-status">Pending</th>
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
                      {record.material_return ? (
                        <FiCheckCircle size={20} className="icon-success" />
                      ) : (
                        <FiX size={20} className="icon-pending" />
                      )}
                    </td>
                    <td className="col-status">
                      {record.material_receiving ? (
                        <FiCheckCircle size={20} className="icon-success" />
                      ) : (
                        <FiX size={20} className="icon-pending" />
                      )}
                    </td>
                    <td className="col-status">
                      {record.material_pending ? (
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
              <FiPackage size={48} />
              <p>No store records found</p>
              <span>Start processing incoming GIS department orders</span>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="professional-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Store Data</h2>
              <button className="modal-close-btn" onClick={() => setShowForm(false)}>
                <FiX size={20} />
              </button>
            </div>

            <form onSubmit={handleSave} className="modal-body">
              <div className="form-group">
                <label className="form-label">
                  <FiPackage size={16} />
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

              {["material_return", "material_receiving", "material_pending"].map((category) => (
                <div className="form-group" key={category}>
                  <label className="form-label">
                    <FiUpload size={16} />
                    <span>{category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</span>
                  </label>
                  {formData[category].map((_, index) => (
                    <div key={index} style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(e, category, index)}
                        className="form-input"
                        style={{ flex: 1 }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveFileField(category, index)}
                        disabled={formData[category].length === 1}
                        className="file-remove-btn"
                        style={{ minWidth: "36px", padding: "8px" }}
                      >
                        <FiX size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddFileField(category)}
                    className="action-btn action-btn-primary"
                    style={{ width: "100%", marginTop: "4px" }}
                  >
                    <FiPlus size={16} />
                    <span>Add File</span>
                  </button>
                </div>
              ))}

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

export default StoreDepartment;
