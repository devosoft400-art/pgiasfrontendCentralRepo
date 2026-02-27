import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Edit, Trash2, AlertCircle, CheckCircle, Search, ChevronUp, ChevronDown, Loader, Calendar, FileText } from 'lucide-react';
import { createApiService } from '../../services/api';

const stagesService = createApiService('/api/stages');

const StagePage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [formErrors, setFormErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [form, setForm] = useState({
    stagesid: '',
    stagesdescription: '',
    financialyear: '',
    fromdate: '',
    todate: '',
    userid: '',
    regstatus: 'R',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const itemsPerPage = 10;

  // Get current user ID from localStorage (set by App.jsx on login)
  const getCurrentUserId = useCallback(() => {
    try {
      const userStr = localStorage.getItem('pgias_user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return user.loginId || 'SYSTEM';
      }
      return 'SYSTEM';
    } catch (e) {
      return 'SYSTEM';
    }
  }, []);

  // Filter and search
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return items;
    return items.filter(item => 
      item.stagesid?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.stagesdescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.financialyear?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return filteredData;
    const sorted = [...filteredData].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      
      // Handle date fields
      if (sortConfig.key === 'fromdate' || sortConfig.key === 'todate') {
        const aDate = new Date(aVal);
        const bDate = new Date(bVal);
        return sortConfig.direction === 'asc' ? aDate - bDate : bDate - aDate;
      }
      
      // Handle string fields
      if (typeof aVal === 'string') {
        return sortConfig.direction === 'asc' 
          ? aVal.localeCompare(bVal) 
          : bVal.localeCompare(aVal);
      }
      
      return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
    });
    return sorted;
  }, [filteredData, sortConfig]);

  // Pagination
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(start, start + itemsPerPage);
  }, [sortedData, currentPage]);

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({ 
      key, 
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc' 
    }));
    setCurrentPage(1);
  };

  // Fetch all stages
  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const data = await stagesService.getAll();
      setItems(Array.isArray(data) ? data : []);
      setError('');
    } catch (e) {
      setError(e.message || 'Failed to load stages');
    } finally {
      setLoading(false);
    }
  };

  // Validation
  const validateForm = () => {
    const errors = {};

    // Stage ID validation
    if (!form.stagesid.trim()) {
      errors.stagesid = 'Stage ID is required';
    } else if (form.stagesid.length > 10) {
      errors.stagesid = 'Stage ID must not exceed 10 characters';
    } else if (!/^[A-Z0-9]+$/.test(form.stagesid)) {
      errors.stagesid = 'Stage ID must contain only uppercase letters and numbers';
    }

    // Description validation
    if (!form.stagesdescription.trim()) {
      errors.stagesdescription = 'Stage Description is required';
    } else if (form.stagesdescription.length > 255) {
      errors.stagesdescription = 'Description must not exceed 255 characters';
    }

    // Financial Year validation
    if (!form.financialyear.trim()) {
      errors.financialyear = 'Financial Year is required';
    } else if (!/^\d{4}-\d{4}$/.test(form.financialyear)) {
      errors.financialyear = 'Financial Year must be in format YYYY-YYYY (e.g., 2025-2026)';
    }

    // From Date validation
    if (!form.fromdate) {
      errors.fromdate = 'From Date is required';
    }

    // To Date validation (optional, but if provided must be after From Date)
    if (form.todate && form.fromdate && new Date(form.fromdate) > new Date(form.todate)) {
      errors.todate = 'To Date must be after From Date';
    }

    // User ID validation
    if (!form.userid.trim()) {
      errors.userid = 'User ID is required';
    }

    // Status validation
    if (!form.regstatus) {
      errors.regstatus = 'Status is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openAdd = () => {
    setModalMode('add');
    setForm({
      stagesid: '',
      stagesdescription: '',
      financialyear: '',
      fromdate: '',
      todate: '',
      userid: getCurrentUserId(),
      regstatus: 'R',
    });
    setFormErrors({});
    setError('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setModalMode('edit');
    setForm({
      stagesid: item.stagesid || '',
      stagesdescription: item.stagesdescription || '',
      financialyear: item.financialyear || '',
      fromdate: item.fromdate ? item.fromdate.substring(0, 10) : '',
      todate: item.todate ? item.todate.substring(0, 10) : '',
      userid: item.userid || '',
      regstatus: item.regstatus || 'R',
    });
    setFormErrors({});
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      setError('');
      
      if (modalMode === 'add') {
        await stagesService.create(form);
        setSuccess('✓ Stage created successfully');
      } else {
        await stagesService.update(form.stagesid, form);
        setSuccess('✓ Stage updated successfully');
      }
      
      setShowModal(false);
      fetchAll();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.message || 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setSubmitting(true);
      setError('');
      await stagesService.delete(id);
      setSuccess('✓ Stage deleted successfully');
      setShowDeleteConfirm(null);
      fetchAll();
      setTimeout(() => setSuccess(''), 3000);
    } catch (e) {
      setError(e.message || 'Delete failed');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('en-GB');
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }} className="py-4">
      <div className="container-fluid px-4">
        {/* Header */}
        <div className="row mb-5">
          <div className="col-md-8">
            <h1 className="fw-bold text-dark mb-2" style={{ fontSize: '2.5rem' }}>Stages Management</h1>
            <p className="text-muted fs-5">Manage stages and phase schedules</p>
          </div>
          {/* <div className="col-md-4 d-flex align-items-center justify-content-end">
            <button 
              className="btn btn-primary btn-lg rounded-pill px-4 shadow-sm" 
              onClick={openAdd}
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
            >
              <Plus size={20} className="me-2" />
              Add Stage
            </button>
          </div> */}
        </div>

        {/* Alerts */}
        {error && (
          <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center rounded-lg shadow-sm mb-4" role="alert">
            <AlertCircle size={20} className="me-3" />
            <div><strong>Error!</strong> {error}</div>
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}
        {success && (
          <div className="alert alert-success alert-dismissible fade show d-flex align-items-center rounded-lg shadow-sm mb-4" role="alert">
            <CheckCircle size={20} className="me-3" />
            <div>{success}</div>
            <button type="button" className="btn-close" onClick={() => setSuccess('')}></button>
          </div>
        )}

        {/* Main Card */}
        <div className="card shadow-lg border-0 rounded-3xl overflow-hidden">
          <div className="card-body p-0">
            {/* Search Bar */}
            <div className="p-4 border-bottom" style={{ background: '#f8f9fa' }}>
              <div className="input-group">
                <span className="input-group-text rounded-start-2xl" style={{ border: '2px solid #e9ecef', background: 'white' }}>
                  <Search size={18} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control rounded-end-2xl"
                  placeholder="Search by Stage ID, Description, or Financial Year..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ border: '2px solid #e9ecef', borderLeft: 'none' }}
                />
              </div>
            </div>

            {/* Content */}
            {loading ? (
              <div className="text-center py-5">
                <Loader className="spinner-border text-primary" size={40} />
                <p className="mt-3 text-muted">Loading stages...</p>
              </div>
            ) : paginatedData.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted fs-5">No stages found</p>
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                      <tr>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('stagesid')}>
                          <div className="d-flex align-items-center">
                            Stage ID
                            {sortConfig.key === 'stagesid' && (
                              sortConfig.direction === 'asc' 
                                ? <ChevronUp size={16} className="ms-2 text-primary" /> 
                                : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('stagesdescription')}>
                          <div className="d-flex align-items-center">
                            Description
                            {sortConfig.key === 'stagesdescription' && (
                              sortConfig.direction === 'asc' 
                                ? <ChevronUp size={16} className="ms-2 text-primary" /> 
                                : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('financialyear')}>
                          <div className="d-flex align-items-center">
                            Financial Year
                            {sortConfig.key === 'financialyear' && (
                              sortConfig.direction === 'asc' 
                                ? <ChevronUp size={16} className="ms-2 text-primary" /> 
                                : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('fromdate')}>
                          <div className="d-flex align-items-center">
                            <Calendar size={16} className="me-1" />
                            From Date
                            {sortConfig.key === 'fromdate' && (
                              sortConfig.direction === 'asc' 
                                ? <ChevronUp size={16} className="ms-2 text-primary" /> 
                                : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('todate')}>
                          <div className="d-flex align-items-center">
                            <Calendar size={16} className="me-1" />
                            To Date
                            {sortConfig.key === 'todate' && (
                              sortConfig.direction === 'asc' 
                                ? <ChevronUp size={16} className="ms-2 text-primary" /> 
                                : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('regstatus')}>
                          <div className="d-flex align-items-center">
                            Status
                            {sortConfig.key === 'regstatus' && (
                              sortConfig.direction === 'asc' 
                                ? <ChevronUp size={16} className="ms-2 text-primary" /> 
                                : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedData.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #dee2e6' }}>
                          <td className="px-4 py-3 fw-semibold">{item.stagesid}</td>
                          <td className="px-4 py-3">{item.stagesdescription}</td>
                          <td className="px-4 py-3"><span className="badge bg-info">{item.financialyear}</span></td>
                          <td className="px-4 py-3">{formatDate(item.fromdate)}</td>
                          <td className="px-4 py-3">{formatDate(item.todate) || '-'}</td>
                          <td className="px-4 py-3">
                            <span className={`badge px-3 py-2 ${item.regstatus === 'R' ? 'bg-success' : 'bg-secondary'}`}>
                              {item.regstatus === 'R' ? 'Registered' : item.regstatus === 'A' ? 'Active' : item.regstatus}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openEdit(item)}>
                              <Edit size={16} />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => setShowDeleteConfirm(item)}>
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="d-flex justify-content-between align-items-center p-4" style={{ background: '#f8f9fa', borderTop: '1px solid #dee2e6' }}>
                  <div className="text-muted">
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedData.length)} of {sortedData.length} records
                  </div>
                  <nav>
                    <ul className="pagination mb-0">
                      <li className="page-item" style={{ opacity: currentPage === 1 ? 0.5 : 1 }}>
                        <button className="page-link" onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>First</button>
                      </li>
                      <li className="page-item" style={{ opacity: currentPage === 1 ? 0.5 : 1 }}>
                        <button className="page-link" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>Prev</button>
                      </li>
                      {[...Array(totalPages)].map((_, i) => (
                        <li key={i + 1} className="page-item">
                          <button className={`page-link ${currentPage === i + 1 ? 'active' : ''}`} onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                          </button>
                        </li>
                      )).slice(Math.max(0, currentPage - 3), Math.min(totalPages, currentPage + 2))}
                      <li className="page-item" style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}>
                        <button className="page-link" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>Next</button>
                      </li>
                      <li className="page-item" style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}>
                        <button className="page-link" onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>Last</button>
                      </li>
                    </ul>
                  </nav>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
                <h5 className="modal-title fw-bold">
                  {modalMode === 'add' ? '➕ Add New Stage' : '✏️ Edit Stage'}
                </h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>

              <div className="modal-body p-4">
                <div className="row g-3">
                  {/* Stage ID */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Stage ID <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className={`form-control ${formErrors.stagesid ? 'is-invalid' : ''}`}
                      placeholder="e.g., STG1"
                      value={form.stagesid}
                      onChange={(e) => setForm({ ...form, stagesid: e.target.value.toUpperCase() })}
                      disabled={modalMode === 'edit'}
                      maxLength="10"
                    />
                    {formErrors.stagesid && <div className="invalid-feedback">{formErrors.stagesid}</div>}
                    <small className="text-muted">Unique identifier (max 10 chars)</small>
                  </div>

                  {/* Financial Year */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Financial Year <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className={`form-control ${formErrors.financialyear ? 'is-invalid' : ''}`}
                      placeholder="e.g., 2025-2026"
                      value={form.financialyear}
                      onChange={(e) => setForm({ ...form, financialyear: e.target.value })}
                    />
                    {formErrors.financialyear && <div className="invalid-feedback">{formErrors.financialyear}</div>}
                    <small className="text-muted">Format: YYYY-YYYY</small>
                  </div>

                  {/* Description */}
                  <div className="col-12">
                    <label className="form-label fw-bold">Stage Description <span className="text-danger">*</span></label>
                    <textarea
                      className={`form-control ${formErrors.stagesdescription ? 'is-invalid' : ''}`}
                      placeholder="e.g., Targets Setting"
                      rows="3"
                      value={form.stagesdescription}
                      onChange={(e) => setForm({ ...form, stagesdescription: e.target.value })}
                      maxLength="255"
                    />
                    {formErrors.stagesdescription && <div className="invalid-feedback">{formErrors.stagesdescription}</div>}
                    <small className="text-muted">{form.stagesdescription.length}/255 characters</small>
                  </div>

                  {/* From Date */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">From Date <span className="text-danger">*</span></label>
                    <input
                      type="date"
                      className={`form-control ${formErrors.fromdate ? 'is-invalid' : ''}`}
                      value={form.fromdate}
                      onChange={(e) => setForm({ ...form, fromdate: e.target.value })}
                    />
                    {formErrors.fromdate && <div className="invalid-feedback">{formErrors.fromdate}</div>}
                  </div>

                  {/* To Date */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">To Date (Optional)</label>
                    <input
                      type="date"
                      className={`form-control ${formErrors.todate ? 'is-invalid' : ''}`}
                      value={form.todate}
                      onChange={(e) => setForm({ ...form, todate: e.target.value })}
                    />
                    {formErrors.todate && <div className="invalid-feedback">{formErrors.todate}</div>}
                  </div>

                  {/* User ID */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">User ID <span className="text-danger">*</span></label>
                    <input
                      type="text"
                      className={`form-control ${formErrors.userid ? 'is-invalid' : ''}`}
                      placeholder="Current User"
                      value={form.userid}
                      onChange={(e) => setForm({ ...form, userid: e.target.value })}
                    />
                    {formErrors.userid && <div className="invalid-feedback">{formErrors.userid}</div>}
                  </div>

                  {/* Status */}
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Status <span className="text-danger">*</span></label>
                    <select
                      className={`form-select ${formErrors.regstatus ? 'is-invalid' : ''}`}
                      value={form.regstatus}
                      onChange={(e) => setForm({ ...form, regstatus: e.target.value })}
                    >
                      <option value="R">Registered</option>
                      <option value="A">Active</option>
                    </select>
                    {formErrors.regstatus && <div className="invalid-feedback">{formErrors.regstatus}</div>}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? <Loader size={16} className="spinner-border spinner-border-sm me-2" /> : null}
                  {modalMode === 'add' ? 'Create Stage' : 'Update Stage'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title fw-bold">Delete Stage?</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowDeleteConfirm(null)}></button>
              </div>
              <div className="modal-body">
                <p>Are you sure you want to delete the stage <strong>{showDeleteConfirm.stagesid}</strong>?</p>
                <p className="text-muted small">This action cannot be undone.</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowDeleteConfirm(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleDelete(showDeleteConfirm.stagesid)}
                  disabled={submitting}
                >
                  {submitting ? <Loader size={16} className="spinner-border spinner-border-sm me-2" /> : null}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StagePage;
