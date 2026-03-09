import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import {
  FiSearch, FiDownload, FiFilter, FiX, FiChevronDown,
  FiDatabase, FiRefreshCw, FiAlertCircle
} from "react-icons/fi";
import "./Management.css";
import "../styles/professional-department.css";

const departments = [
  "Work Receiving",
  "Emergency & Maintenance",
  "Survey",
  "Permission",
  "Safety",
  "Work Execution",
  "Laboratory",
  "Permission Closing",
  "Work Closing",
  "Drawing",
  "GIS",
  "Store"
];

const departmentColumns = {
  "Survey": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Hand Over Date", accessor: "handover_date" },
    { header: "Return Date", accessor: "return_date" },
    { header: "Remarks", accessor: "remark" },
  ],
  "Permission": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Permission Number", accessor: "permission_number" },
    { header: "Request Date", accessor: "request_date" },
    { header: "Document Complete", accessor: "Document_complete" },
    { header: "Start Date", accessor: "start_date" },
    { header: "End Date", accessor: "end_date" },
  ],
  "Safety": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Permission Number", accessor: "permission_number" },
    { header: "Safety Signs Completed", accessor: "safety_signs_completed" },
    { header: "Safety Barriers Completed", accessor: "safety_barriers_completed" },
    { header: "Safety Lights Completed", accessor: "safety_lights_completed" },
    { header: "Safety Board Completed", accessor: "safety_board_completed" },
    { header: "Handover To Execution", accessor: "handover_to_execution" },
  ],
  "Work Execution": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Permission Number", accessor: "permission_number" },
    { header: "Description", accessor: "description" },
    { header: "Engineer Name", accessor: "engineer_name" },
    { header: "Start Date", accessor: "start_date" },
    { header: "End Date", accessor: "end_date" },
    { header: "Contractor Name", accessor: "contractor_name" },
    { header: "Work Status", accessor: "work_status" },
  ],
  "Laboratory": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Permission Number", accessor: "permission_number" },
    { header: "Sample Reference", accessor: "sample_reference" },
    { header: "Status", accessor: "status" },
    { header: "Sample Send Date", accessor: "sample_send_date" },
    { header: "Report Date", accessor: "report_date" },
  ],
  "Work Receiving": [
    { header: "Work Order Number", accessor: "work_order_number" },
    { header: "Work Description", accessor: "work_description" },
    { header: "Nature of Work", accessor: "nature_of_work" },
    { header: "Location", accessor: "location" },
    { header: "Priority", accessor: "priority" },
    { header: "Department", accessor: "current_department" },
    { header: "Planned Start Date", accessor: "planned_start_date" },
    { header: "Planned Completion Date", accessor: "planned_completion_date" },
    { header: "Actual Start Date", accessor: "actual_start_date" },
    { header: "Actual Completion Date", accessor: "actual_completion_date" },
    { header: "Budget", accessor: "budget" },
    { header: "Actual Cost", accessor: "actual_cost" },
    { header: "Status", accessor: "status" },
    { header: "Completion Percentage", accessor: "completion_percentage" },
  ],
  "Emergency & Maintenance": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Work Order Number", accessor: "work_order_number" },
    { header: "Emergency Type", accessor: "emergency_type" },
    { header: "Location", accessor: "location" },
    { header: "Description", accessor: "description" },
    { header: "Priority", accessor: "priority" },
    { header: "Status", accessor: "status" },
    { header: "Assigned Team", accessor: "assigned_team" },
    { header: "Response Time", accessor: "response_time" },
    { header: "Resolution Time", accessor: "resolution_time" },
  ],
  "Permission Closing": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Permission Number", accessor: "permission_number" },
    { header: "Closing Date", accessor: "closing_date" },
    { header: "Final Status", accessor: "final_status" },
    { header: "Remarks", accessor: "remarks" },
  ],
  "Work Closing": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Work Order Number", accessor: "work_order_number" },
    { header: "Permission Number", accessor: "permission_number" },
    { header: "Closing Date", accessor: "closing_date" },
    { header: "Final Sign Off", accessor: "final_sign_off" },
    { header: "Remarks", accessor: "remarks" },
    { header: "Status", accessor: "status" },
  ],
  "Drawing": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Drawing Number", accessor: "drawing_number" },
    { header: "Drawing Type", accessor: "drawing_type" },
    { header: "Revision Number", accessor: "revision_number" },
    { header: "Status", accessor: "status" },
    { header: "Approved Date", accessor: "approved_date" },
  ],
  "GIS": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "GIS Reference", accessor: "gis_reference" },
    { header: "Coordinates", accessor: "coordinates" },
    { header: "Layer Type", accessor: "layer_type" },
    { header: "Updated Date", accessor: "updated_date" },
  ],
  "Store": [
    { header: "Work Order ID", accessor: "work_order_id" },
    { header: "Item Code", accessor: "item_code" },
    { header: "Item Name", accessor: "item_name" },
    { header: "Quantity", accessor: "quantity" },
    { header: "Unit", accessor: "unit" },
    { header: "Issue Date", accessor: "issue_date" },
    { header: "Status", accessor: "status" },
  ],
};

const getColumns = (selectedDept) => {
  return Array.isArray(departmentColumns[selectedDept]) ? departmentColumns[selectedDept] : [];
};

const Management = () => {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [selectedDept, setSelectedDept] = useState("Work Receiving");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDepartmentFilter = useCallback((dept, dataSource = null) => {
    setSelectedDept(dept);
    setIsSearching(true);
    axios
      .get("https://constructionproject-production.up.railway.app/api/management/search-filter?type=current_department&value=" + dept)
      .then((response) => setSearchResult(response.data))
      .catch((error) => console.error("Department filter error:", error))
      .finally(() => setIsSearching(false));
  }, []);

  const fetchManagementData = useCallback(() => {
    setLoading(true);
    axios
      .get("https://constructionproject-production.up.railway.app/api/management/management-data")
      .then((response) => {
        setData(response.data);
        handleDepartmentFilter("Work Receiving", response.data);
        showNotification("Data refreshed successfully", "success");
      })
      .catch((error) => {
        console.error("Error fetching management data:", error);
        showNotification("Failed to load data", "error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [handleDepartmentFilter]);

  useEffect(() => {
    fetchManagementData();
  }, [fetchManagementData]);

  const handleSearch = () => {
    if (searchTerm.trim() === "") {
      setSearchResult(data);
      showNotification("Please enter a search term", "warning");
      return;
    }
    
    setIsSearching(true);
    axios
      .get("https://constructionproject-production.up.railway.app/api/management/search-workorder/" + searchTerm)
      .then((response) => {
        setSearchResult(response.data);
        if (response.data.length === 0) {
          showNotification("No results found for this work order", "info");
        } else {
          showNotification(`Found ${response.data.length} result(s)`, "success");
        }
      })
      .catch((error) => {
        console.error("Search error:", error);
        showNotification("Search failed", "error");
      })
      .finally(() => setIsSearching(false));
  };

  const downloadExcel = () => {
    const columns = getColumns(selectedDept);
    const exportData = searchResult.map(row => {
      const formattedRow = {};
      columns.forEach(col => {
        const cellValue = row[col.accessor];
        if (cellValue === null || cellValue === undefined) {
          formattedRow[col.header] = '';
        } else if (typeof cellValue === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(cellValue)) {
          formattedRow[col.header] = new Date(cellValue).toISOString().slice(0, 10);
        } else if (typeof cellValue === 'object') {
          formattedRow[col.header] = JSON.stringify(cellValue);
        } else {
          formattedRow[col.header] = cellValue;
        }
      });
      return formattedRow;
    });

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, selectedDept);
    XLSX.writeFile(workbook, selectedDept.replace(/\s+/g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.xlsx');
    showNotification("Excel file exported successfully", "success");
  };

  const clearSearch = () => {
    setSearchTerm("");
    handleDepartmentFilter(selectedDept);
  };

  const formatCellValue = (value) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(value)) {
      return new Date(value).toLocaleDateString();
    }
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    return value;
  };

  if (loading) {
    return (
      <div className="professional-department-container">
        <div className="management-loading">
          <div className="loading-spinner"></div>
          <p>Loading management data...</p>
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

      {/* Header Section */}
      <div className="department-header-section">
        <div className="department-header-content">
          <div className="department-title-group">
            <div className="header-icon-wrapper">
              <FiDatabase size={32} />
            </div>
            <div className="department-title-text">
              <h1>Data Management</h1>
              <p>View and export data from all departments</p>
            </div>
          </div>
        </div>
      </div>

      <div className="management-controls">
        <div className="control-group">
          <label className="control-label">
            <FiFilter size={16} />
            <span>Department</span>
          </label>
          <div className="department-dropdown">
            <button 
              className="dropdown-trigger"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <span>{selectedDept}</span>
              <FiChevronDown size={18} className={isDropdownOpen ? 'rotate' : ''} />
            </button>
            {isDropdownOpen && (
              <div className="dropdown-menu">
                {departments.map((dept, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      handleDepartmentFilter(dept);
                      setIsDropdownOpen(false);
                    }}
                    className={selectedDept === dept ? 'dropdown-item active' : 'dropdown-item'}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="control-group">
          <label className="control-label">
            <FiSearch size={16} />
            <span>Search Work Order</span>
          </label>
          <div className="search-group">
            <input
              type="text"
              placeholder="Enter work order number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="search-input"
            />
            {searchTerm && (
              <button className="btn-icon" onClick={clearSearch} title="Clear search">
                <FiX size={18} />
              </button>
            )}
            <button className="btn btn-primary" onClick={handleSearch}>
              <FiSearch size={16} />
              Search
            </button>
          </div>
        </div>

        <div className="control-actions">
          <button className="btn btn-ghost" onClick={fetchManagementData} title="Refresh data">
            <FiRefreshCw size={16} />
            Refresh
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={downloadExcel}
            disabled={searchResult.length === 0}
          >
            <FiDownload size={16} />
            Export Excel
          </button>
        </div>
      </div>

      <div className="data-info-bar">
        <div className="info-item">
          <FiDatabase size={16} />
          <span>{searchResult.length} records found</span>
        </div>
        {selectedDept && (
          <div className="info-item" style={{ marginLeft: 'auto' }}>
            <span className="badge badge-info">{selectedDept}</span>
          </div>
        )}
      </div>

      <div className="department-table-section">
        <div className="professional-table-wrapper">
          {isSearching ? (
            <div className="table-loading">
              <div className="loading-spinner-small"></div>
              <p>Loading data...</p>
            </div>
          ) : getColumns(selectedDept).length > 0 ? (
            <table className="professional-table">
              <thead>
                <tr>
                  {getColumns(selectedDept).map((col) => (
                    <th key={col.accessor}>{col.header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {searchResult.length > 0 ? (
                  searchResult.map((row, index) => (
                    <tr key={index}>
                      {getColumns(selectedDept).map((col) => (
                        <td key={col.accessor}>
                          {formatCellValue(row[col.accessor])}
                        </td>
                      ))}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={getColumns(selectedDept).length} className="empty-state-cell">
                      <div className="empty-content">
                        <FiDatabase size={48} />
                        <p>No records found</p>
                        <span>Try adjusting your search or filters</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiFilter size={48} />
              <p>Select a department to view data</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Management;
