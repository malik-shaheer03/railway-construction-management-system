import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiFileText, FiDownload, FiEye, FiX, FiUpload, FiSave, FiDollarSign, FiCheckCircle, FiClock } from "react-icons/fi";
import "../styles/invoice.css";
import "../styles/professional-department.css";

const Invoice = () => {
  const [upperData, setUpperData] = useState([]);
  const [lowerData, setLowerData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [showPreview, setShowPreview] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [formData, setFormData] = useState({
    work_order_id: '',
    po_number: '',
    files: null,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [upperResponse, lowerResponse] = await Promise.all([
          axios.get("https://constructionproject-production.up.railway.app/api/invoice/invoice-coming"),
          axios.get("https://constructionproject-production.up.railway.app/api/invoice/invoice-data")
        ]);
        setUpperData(upperResponse.data || []);
        setLowerData(lowerResponse.data || []);
      } catch (error) {
        console.error("Error fetching data:", error);
        showNotification("Error loading invoice data.", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 4000);
  };

  const handleGenerateInvoice = (record) => {
    setFormData({ work_order_id: record.work_order_id, po_number: '', files: null });
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData(prev => ({ ...prev, files: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.work_order_id || !formData.po_number || !formData.files) {
      showNotification("Please fill all fields and attach the file.", "error");
      return;
    }
    
    const uploadData = new FormData();
    uploadData.append("work_order_id", formData.work_order_id);
    uploadData.append("po_number", formData.po_number);
    uploadData.append("files", formData.files);

    try {
      await axios.post("https://constructionproject-production.up.railway.app/api/invoice/upload-and-save-invoice", uploadData);
      showNotification("Invoice generated successfully.", "success");
      setShowForm(false);

      setTimeout(async () => {
        const lowerResponse = await axios.get("https://constructionproject-production.up.railway.app/api/invoice/invoice-data");
        setLowerData(lowerResponse.data || []);

        const upperResponse = await axios.get("https://constructionproject-production.up.railway.app/api/invoice/invoice-coming");
        const filteredUpperData = upperResponse.data.filter(
          (item) => !lowerResponse.data.some(invoice => invoice.work_order_id === item.work_order_id)
        );
        setUpperData(filteredUpperData);

        const newInvoice = lowerResponse.data.find(item => item.work_order_id === formData.work_order_id);
        if (newInvoice && newInvoice.files) {
          setSelectedInvoice(newInvoice);
          setShowPreview(true);
        } else {
          showNotification("Invoice saved but file not yet available.", "info");
        }
      }, 1000);
    } catch (error) {
      console.error("Invoice submission error:", error);
      showNotification("Error generating invoice.", "error");
    }
  };

  const openInvoicePreview = (invoice) => {
    if (!invoice) {
      showNotification("No invoice data available for preview.", "error");
      return;
    }

    const invoiceObj = lowerData.find(i => i.files === invoice || i.invoice_id === invoice.invoice_id);
    if (invoiceObj) {
      setSelectedInvoice(invoiceObj);
      setShowPreview(true);
    }
  };

  const pendingInvoices = upperData.length;
  const generatedInvoices = lowerData.length;
  const totalAmount = lowerData.length; // Placeholder - can be replaced with actual amount if available

  return (
    <div className="professional-department-container">
      {notification.show && (
        <div className={"notification-toast notification-" + notification.type}>
          <FiFileText size={20} />
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ show: false, message: '', type: '' })}>
            <FiX size={18} />
          </button>
        </div>
      )}

      <div className="department-header-section">
        <div className="header-icon-wrapper">
          <FiDollarSign size={32} />
        </div>
        <div className="header-title-group">
          <h1>Invoice Management</h1>
          <p>Invoice generation and tracking system</p>
        </div>
      </div>

      <div className="department-stats-row">
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--warning-light)" }}>
            <FiClock size={24} style={{ color: "var(--warning)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{pendingInvoices}</div>
            <div className="stat-label">Pending Invoices</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--success-light)" }}>
            <FiCheckCircle size={24} style={{ color: "var(--success)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{generatedInvoices}</div>
            <div className="stat-label">Generated Invoices</div>
          </div>
        </div>
        <div className="stat-card-mini">
          <div className="stat-icon" style={{ background: "var(--info-light)" }}>
            <FiDollarSign size={24} style={{ color: "var(--info)" }} />
          </div>
          <div className="stat-content">
            <div className="stat-value">{totalAmount}</div>
            <div className="stat-label">Total Invoices</div>
          </div>
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Work Orders Awaiting Invoice</h2>
          <span className="table-count-badge">{upperData.length} pending</span>
        </div>
        <div className="professional-table-wrapper">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading work orders...</p>
            </div>
          ) : upperData.length > 0 ? (
            <table className="professional-table">
              <thead>
                <tr>
                  <th className="col-work-order">Work Order ID</th>
                  <th className="col-actions">Action</th>
                </tr>
              </thead>
              <tbody>
                {upperData.map((record) => (
                  <tr key={record.work_order_id}>
                    <td className="col-work-order">
                      <span className="font-semibold">{record.work_order_id}</span>
                    </td>
                    <td className="col-actions">
                      <button 
                        className="action-btn action-btn-primary"
                        onClick={() => handleGenerateInvoice(record)}
                      >
                        <FiFileText size={14} />
                        <span>Generate Invoice</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiFileText size={48} />
              <p>No pending work orders found</p>
              <span>All work orders have invoices generated</span>
            </div>
          )}
        </div>
      </div>

      <div className="department-table-section">
        <div className="table-header-row">
          <h2>Generated Invoices</h2>
          <span className="table-count-badge">{lowerData.length} records</span>
        </div>
        <div className="professional-table-wrapper">
          {loading && !lowerData.length ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading invoices...</p>
            </div>
          ) : lowerData.length > 0 ? (
            <table className="professional-table">
              <thead>
                <tr>
                  <th className="col-sr">Invoice ID</th>
                  <th className="col-work-order">Work Order ID</th>
                  <th className="col-permission">PO Number</th>
                  <th className="col-actions">Action</th>
                </tr>
              </thead>
              <tbody>
                {lowerData.map((invoice, index) => (
                  <tr key={invoice.invoice_id}>
                    <td className="col-sr">{index + 1}</td>
                    <td className="col-work-order">
                      <span className="font-semibold">{invoice.work_order_id}</span>
                    </td>
                    <td className="col-permission">{invoice.po_number}</td>
                    <td className="col-actions">
                      <button 
                        className="action-btn action-btn-primary"
                        onClick={() => openInvoicePreview(invoice)}
                      >
                        <FiEye size={14} />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <FiFileText size={48} />
              <p>No invoices generated yet</p>
              <span>Start generating invoices from pending work orders</span>
            </div>
          )}
        </div>
      </div>

      {showForm && (
        <div className="professional-modal-overlay" onClick={() => setShowForm(false)}>
          <div className="professional-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Generate Invoice</h2>
              <button className="modal-close-btn" onClick={() => setShowForm(false)}>
                <FiX size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label className="form-label">
                  <FiFileText size={16} />
                  <span>Work Order ID</span>
                </label>
                <input 
                  type="text" 
                  value={formData.work_order_id} 
                  disabled 
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <FiFileText size={16} />
                  <span>PO Number <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <input 
                  type="text" 
                  name="po_number" 
                  value={formData.po_number} 
                  onChange={handleChange}
                  placeholder="Enter PO number"
                  className="form-input"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <FiUpload size={16} />
                  <span>Upload Invoice File <span style={{ color: "var(--danger)" }}>*</span></span>
                </label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx"
                  className="file-input"
                  id="invoice-file"
                  style={{ display: "none" }}
                  required
                />
                <label htmlFor="invoice-file" className="file-upload-btn">
                  <FiUpload size={18} />
                  <span>{formData.files ? formData.files.name : 'Choose invoice file'}</span>
                </label>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <FiSave size={16} />
                  Save Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPreview && selectedInvoice && (
        <div className="professional-modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="professional-modal-content modal-preview" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "900px" }}>
            <div className="modal-header">
              <h2>Invoice Preview</h2>
              <button className="modal-close-btn" onClick={() => setShowPreview(false)}>
                <FiX size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px", padding: "16px", background: "var(--gray-50)", borderRadius: "var(--radius-md)" }}>
                <div>
                  <h3 style={{ margin: "0 0 8px 0" }}>MMC Construction</h3>
                  <p style={{ margin: "4px 0", color: "var(--gray-600)" }}>1234 Builder St.</p>
                  <p style={{ margin: "4px 0", color: "var(--gray-600)" }}>City, Country</p>
                  <p style={{ margin: "4px 0", color: "var(--gray-600)" }}>Phone: +123 456 7890</p>
                  <p style={{ margin: "4px 0", color: "var(--gray-600)" }}>Email: info@mmcconstruction.com</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <h3 style={{ margin: "0 0 8px 0" }}>Invoice</h3>
                  <p style={{ margin: "4px 0" }}><strong>ID:</strong> {selectedInvoice.invoice_id}</p>
                  <p style={{ margin: "4px 0" }}><strong>Date:</strong> {new Date(selectedInvoice.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
              </div>
              
              <div style={{ marginBottom: "24px", padding: "16px", background: "var(--gray-50)", borderRadius: "var(--radius-md)" }}>
                <p style={{ margin: "8px 0" }}><strong>Work Order ID:</strong> {selectedInvoice.work_order_id}</p>
                <p style={{ margin: "8px 0" }}><strong>PO Number:</strong> {selectedInvoice.po_number}</p>
              </div>

              {selectedInvoice.files && (
                <div>
                  <iframe
                    src={selectedInvoice.files}
                    title="Invoice File"
                    style={{ width: "100%", height: "500px", border: "1px solid var(--gray-300)", borderRadius: "var(--radius-md)", marginBottom: "16px" }}
                  />
                  <button
                    className="action-btn action-btn-download"
                    onClick={() => window.open(selectedInvoice.files, "_blank")}
                    style={{ width: "100%" }}
                  >
                    <FiDownload size={16} />
                    <span>Download Invoice</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoice;
