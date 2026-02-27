import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, AlertCircle, CheckCircle, ChevronUp, ChevronDown, Loader, X } from 'lucide-react';
import { userRoleAPI, roleAPI, centresAPI } from '../services/api';

const RolePageAssignmentPage = () => {
  const [assignments, setAssignments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [centres, setCentres] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'loginId', direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const itemsPerPage = 10;

  // Form state
  const [formData, setFormData] = useState({
    loginId: '',
    roleCode: '',
    centreCode: '',
    fromDate: '',
    toDate: '',
    regStatus: 'R'
  });

  const [formErrors, setFormErrors] = useState({});

  // Fetch all data on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [assignData, rolesData, centresData] = await Promise.all([
        userRoleAPI.getAll(),
        roleAPI.getAll(),
        centresAPI.getAll()
      ]);
      setAssignments(Array.isArray(assignData) ? assignData : []);
      setRoles(Array.isArray(rolesData) ? rolesData : []);
      setCentres(Array.isArray(centresData) ? centresData : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};

    if (!formData.loginId || formData.loginId.trim() === '') {
      errors.loginId = 'Login ID is required';
    }
    if (!formData.roleCode || formData.roleCode.trim() === '') {
      errors.roleCode = 'Role is required';
    }
    if (!formData.centreCode || formData.centreCode.trim() === '') {
      errors.centreCode = 'Centre is required';
    }
    if (!formData.fromDate || formData.fromDate.trim() === '') {
      errors.fromDate = 'From Date is required';
    }
    if (formData.toDate && formData.fromDate > formData.toDate) {
      errors.toDate = 'To Date must be after From Date';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      loginId: '',
      roleCode: '',
      centreCode: '',
      fromDate: '',
      toDate: '',
      regStatus: 'R'
    });
    setFormErrors({});
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode('create');
    setSelectedAssignment(null);
    setShowModal(true);
  };

  const openEditModal = (assignment) => {
    setFormData({
      loginId: assignment.loginId,
      roleCode: assignment.roleCode,
      centreCode: assignment.centreCode,
      fromDate: assignment.fromDate,
      toDate: assignment.toDate || '',
      regStatus: assignment.regStatus || 'R'
    });
    setFormErrors({});
    setSelectedAssignment(assignment);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const payload = {
        loginId: formData.loginId,
        roleCode: formData.roleCode,
        centreCode: formData.centreCode,
        fromDate: formData.fromDate,
        toDate: formData.toDate || null,
        regStatus: formData.regStatus,
        userId: formData.loginId
      };

      if (modalMode === 'create') {
        await userRoleAPI.create(payload);
        setSuccess('✓ Role assigned successfully');
      } else {
        await userRoleAPI.update(
          selectedAssignment.loginId,
          selectedAssignment.roleCode,
          selectedAssignment.centreCode,
          payload
        );
        setSuccess('✓ Role assignment updated successfully');
      }

      setShowModal(false);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || (modalMode === 'create' ? 'Failed to assign role' : 'Failed to update role'));
      console.error('Error submitting form:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (assignment) => {
    if (!window.confirm('Are you sure you want to revoke this role assignment?')) {
      return;
    }

    try {
      setError('');
      await userRoleAPI.delete(assignment.loginId, assignment.roleCode, assignment.centreCode);
      setSuccess('✓ Role revoked successfully');
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to revoke role');
      console.error('Error deleting assignment:', err);
    }
  };

  // Get role name from role code
  const getRoleName = (roleCode) => {
    const role = roles.find(r => r.roleCode === roleCode || r.name === roleCode);
    return role ? (role.roleDescription || role.roleCode) : roleCode;
  };

  // Get centre name from centre code
  const getCentreName = (centreCode) => {
    if (centreCode === 'All') return 'All Centres';
    const centre = centres.find(c => c.centreCode === centreCode);
    return centre ? centre.centreName : centreCode;
  };

  const filteredAssignments = assignments.filter(assignment =>
    assignment.loginId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    assignment.roleCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    assignment.centreCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedAssignments = [...filteredAssignments].sort((a, b) => {
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    if (typeof aVal === 'string') {
      return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
  });

  const paginatedAssignments = sortedAssignments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(sortedAssignments.length / itemsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }} className="py-4">
      <div className="container-fluid px-4">
        {/* Header */}
        <div className="row mb-5">
          <div className="col-md-8">
            <h1 className="fw-bold text-dark mb-2" style={{ fontSize: '2.5rem' }}>� User Role Assignment</h1>
            <p className="text-muted fs-5">Manage user roles and centre access</p>
          </div>
          <div className="col-md-4 d-flex justify-content-end align-items-center">
            <button 
              className="btn btn-primary btn-lg rounded-pill px-5"
              onClick={openCreateModal}
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)' }}
            >
              <Plus size={20} className="me-2" /> Assign Role
            </button>
          </div>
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
            {/* Search Filter */}
            <div className="p-4 border-bottom" style={{ background: '#f8f9fa' }}>
              <div className="input-group">
                <span className="input-group-text rounded-start-2xl" style={{ border: '2px solid #e9ecef', background: 'white' }}>
                  <Search size={18} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control rounded-end-2xl"
                  placeholder="Search by Login ID, Role, or Centre..."
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                  style={{ border: '2px solid #e9ecef', borderLeft: 'none' }}
                />
              </div>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="text-center py-5">
                <Loader className="spinner-border text-primary" size={40} />
                <p className="mt-3 text-muted">Loading assignments...</p>
              </div>
            ) : paginatedAssignments.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted fs-5">No role assignments found</p>
              </div>
            ) : (
              <>
                {/* Table */}
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                      <tr>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('loginId')}>
                          <div className="d-flex align-items-center">
                            Login ID
                            {sortConfig.key === 'loginId' && (
                              sortConfig.direction === 'asc' ? <ChevronUp size={16} className="ms-2 text-primary" /> : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('roleCode')}>
                          <div className="d-flex align-items-center">
                            Role
                            {sortConfig.key === 'roleCode' && (
                              sortConfig.direction === 'asc' ? <ChevronUp size={16} className="ms-2 text-primary" /> : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark">Role Name</th>
                        <th className="px-4 py-3 fw-bold text-dark cursor-pointer" onClick={() => handleSort('centreCode')}>
                          <div className="d-flex align-items-center">
                            Centre
                            {sortConfig.key === 'centreCode' && (
                              sortConfig.direction === 'asc' ? <ChevronUp size={16} className="ms-2 text-primary" /> : <ChevronDown size={16} className="ms-2 text-primary" />
                            )}
                          </div>
                        </th>
                        <th className="px-4 py-3 fw-bold text-dark">From Date</th>
                        <th className="px-4 py-3 fw-bold text-dark">To Date</th>
                        <th className="px-4 py-3 fw-bold text-dark text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedAssignments.map((assignment, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid #dee2e6' }}>
                          <td className="px-4 py-3"><span className="fw-semibold">{assignment.loginId}</span></td>
                          <td className="px-4 py-3"><span className="badge bg-light text-dark">{assignment.roleCode}</span></td>
                          <td className="px-4 py-3"><small className="text-muted">{getRoleName(assignment.roleCode)}</small></td>
                          <td className="px-4 py-3"><span className="badge bg-secondary">{getCentreName(assignment.centreCode)}</span></td>
                          <td className="px-4 py-3"><small>{assignment.fromDate}</small></td>
                          <td className="px-4 py-3"><small>{assignment.toDate || '—'}</small></td>
                          <td className="px-4 py-3 text-center">
                            <button 
                              className="btn btn-sm btn-outline-warning me-2" 
                              onClick={() => openEditModal(assignment)}
                              title="Edit assignment"
                            >
                              <Edit size={16} />
                            </button>
                            <button 
                              className="btn btn-sm btn-outline-danger" 
                              onClick={() => handleDelete(assignment)}
                              title="Delete assignment"
                            >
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
                    Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, sortedAssignments.length)} of {sortedAssignments.length} records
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

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-3xl border-0 shadow-xl">
              <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} className="modal-header border-0 text-white rounded-top-3xl">
                <h5 className="modal-title fw-bold fs-5">
                  {modalMode === 'create' ? '➕ Assign New Role' : '✏️ Edit Role Assignment'}
                </h5>
                <button onClick={() => { setShowModal(false); resetForm(); }} className="btn-close btn-close-white"></button>
              </div>
              <div className="modal-body p-5">
                <form onSubmit={handleSubmit}>
                  {/* Login ID */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      Login ID <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-lg rounded-2xl ${formErrors.loginId ? 'is-invalid' : ''}`}
                      name="loginId"
                      value={formData.loginId}
                      onChange={handleInputChange}
                      placeholder="Enter employee ID"
                      disabled={modalMode === 'edit'}
                      style={{ border: '2px solid #e9ecef' }}
                    />
                    {formErrors.loginId && <div className="invalid-feedback d-block">{formErrors.loginId}</div>}
                  </div>

                  {/* Role */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      Role <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select form-control-lg rounded-2xl ${formErrors.roleCode ? 'is-invalid' : ''}`}
                      name="roleCode"
                      value={formData.roleCode}
                      onChange={handleInputChange}
                      disabled={modalMode === 'edit'}
                      style={{ border: '2px solid #e9ecef' }}
                    >
                      <option value="">-- Select Role --</option>
                      {roles.map(role => (
                        <option key={role.roleCode} value={role.roleCode}>
                          {role.roleCode} - {role.roleDescription}
                        </option>
                      ))}
                    </select>
                    {formErrors.roleCode && <div className="invalid-feedback d-block">{formErrors.roleCode}</div>}
                  </div>

                  {/* Role Name (Read-only) */}
                  {formData.roleCode && (
                    <div className="mb-4">
                      <label className="form-label fw-bold text-dark">Role Name</label>
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-2xl"
                        value={getRoleName(formData.roleCode)}
                        disabled
                        style={{ border: '2px solid #e9ecef', backgroundColor: '#f8f9fa' }}
                      />
                    </div>
                  )}

                  {/* Centre */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      Centre <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select form-control-lg rounded-2xl ${formErrors.centreCode ? 'is-invalid' : ''}`}
                      name="centreCode"
                      value={formData.centreCode}
                      onChange={handleInputChange}
                      style={{ border: '2px solid #e9ecef' }}
                    >
                      <option value="">-- Select Centre --</option>
                      <option value="All">All Centres</option>
                      {centres.map(centre => (
                        <option key={centre.centreCode} value={centre.centreCode}>
                          {centre.centreCode} - {centre.centreName}
                        </option>
                      ))}
                    </select>
                    {formErrors.centreCode && <div className="invalid-feedback d-block">{formErrors.centreCode}</div>}
                  </div>

                  {/* From Date */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      From Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-lg rounded-2xl ${formErrors.fromDate ? 'is-invalid' : ''}`}
                      name="fromDate"
                      value={formData.fromDate}
                      onChange={handleInputChange}
                      style={{ border: '2px solid #e9ecef' }}
                    />
                    {formErrors.fromDate && <div className="invalid-feedback d-block">{formErrors.fromDate}</div>}
                  </div>

                  {/* To Date */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      To Date <span className="text-muted">(Optional)</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-lg rounded-2xl ${formErrors.toDate ? 'is-invalid' : ''}`}
                      name="toDate"
                      value={formData.toDate}
                      onChange={handleInputChange}
                      style={{ border: '2px solid #e9ecef' }}
                    />
                    {formErrors.toDate && <div className="invalid-feedback d-block">{formErrors.toDate}</div>}
                  </div>
                </form>
              </div>
              <div className="modal-footer border-0 p-4" style={{ backgroundColor: '#f8f9fa' }}>
                <button className="btn btn-secondary btn-lg rounded-pill px-4" onClick={() => { setShowModal(false); resetForm(); }}>Cancel</button>
                <button className="btn btn-primary btn-lg rounded-pill px-4" onClick={handleSubmit} disabled={submitting} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
                  {submitting ? <><Loader size={16} className="me-2" /> Saving...</> : (modalMode === 'create' ? 'Assign Role' : 'Update Assignment')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolePageAssignmentPage;
