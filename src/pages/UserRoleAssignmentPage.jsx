import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Edit, Trash2, Search, AlertCircle, CheckCircle, ChevronUp, ChevronDown, Loader } from 'lucide-react';
import Select from 'react-select';
import { userRoleAPI, roleAPI, centresAPI } from '../services/api';

const UserRoleAssignmentPage = () => {
  const [userRoles, setUserRoles] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    loginId: '',
    roleCode: '',
    centreCode: '',
    fromDate: '',
    toDate: ''
  });
  const [validationErrors, setValidationErrors] = useState({});
  const [centres, setCentres] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const itemsPerPage = 10;

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const [userRolesData, rolesData, centresData] = await Promise.all([
        userRoleAPI.getAll(),
        roleAPI.getAll(),
        centresAPI.getAll()
      ]);
      
      setUserRoles(Array.isArray(userRolesData) ? userRolesData : []);
      setRoles(Array.isArray(rolesData) ? rolesData : []);
      console.log('Centres data received:', centresData);
      setCentres(Array.isArray(centresData) ? centresData : []);
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.loginId.trim()) {
      errors.loginId = 'Login ID is required';
    }
    if (!formData.roleCode) {
      errors.roleCode = 'Role is required';
    }
    if (!formData.centreCode) {
      errors.centreCode = 'Centre Code is required';
    }
    if (!formData.fromDate) {
      errors.fromDate = 'From Date is required';
    }
    if (formData.toDate && formData.fromDate > formData.toDate) {
      errors.toDate = 'To Date must be after From Date';
    }
    return errors;
  };

  const handleAdd = () => {
    setModalMode('add');
    setFormData({
      loginId: '',
      roleCode: '',
      centreCode: '',
      fromDate: '',
      toDate: ''
    });
    setValidationErrors({});
    setShowModal(true);
  };

  const handleEdit = (assignment) => {
    setModalMode('edit');
    setSelectedAssignment(assignment);
    setFormData({
      loginId: assignment.loginId || '',
      roleCode: assignment.roleCode || '',
      centreCode: assignment.centreCode || '',
      fromDate: assignment.fromDate || '',
      toDate: assignment.toDate || ''
    });
    setValidationErrors({});
    setShowModal(true);
  };

  const handleDelete = async (loginId, roleCode, centreCode) => {
    try {
      setSubmitting(true);
      setError('');
      await userRoleAPI.delete(loginId, roleCode, centreCode);
      setSuccess('✓ Role assignment revoked successfully');
      setShowDeleteConfirm(null);
      fetchData();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to revoke role assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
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
        regStatus: 'R',
        userId: formData.loginId
      };

      if (modalMode === 'add') {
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
      setError(err.message || 'Failed to save role assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let newFormData = {
      ...formData,
      [name]: value
    };
    
    // If role is admin, automatically set centre to 'All'
    if (name === 'roleCode' && value === 'admin') {
      newFormData.centreCode = 'All';
    }
    
    setFormData(newFormData);
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  // Handle React-Select change for Role
  const handleRoleSelectChange = (option) => {
    let newFormData = {
      ...formData,
      roleCode: option ? option.value : ''
    };
    
    // If role is admin, automatically set centre to 'All'
    if (option?.value === 'ADM') {
      newFormData.centreCode = 'All';
    }
    
    setFormData(newFormData);
    if (validationErrors.roleCode) {
      setValidationErrors(prev => ({
        ...prev,
        roleCode: ''
      }));
    }
  };

  // Handle React-Select change for Centre
  const handleCentreSelectChange = (option) => {
    setFormData(prev => ({
      ...prev,
      centreCode: option ? option.value : ''
    }));
    if (validationErrors.centreCode) {
      setValidationErrors(prev => ({
        ...prev,
        centreCode: ''
      }));
    }
  };

  // Role options for Select
  const roleOptions = useMemo(() => {
    return roles.map(role => ({
      value: role.roleCode,
      label: `${role.roleCode} - ${role.roleDescription}`
    }));
  }, [roles]);

  // Centre options for Select
  const centreOptions = useMemo(() => {
    const options = [
      { value: 'All', label: 'All Centres' }
    ];
    if (centres && centres.length > 0) {
      const centreList = centres.map(centre => ({
        value: centre.centreCode || centre.centrecode,
        label: `${centre.centreCode || centre.centrecode} - ${centre.centreName || centre.centrelongname}`
      }));
      return [...options, ...centreList];
    }
    return options;
  }, [centres]);

  // Custom styles for react-select
  const customSelectStyles = {
    control: (base) => ({
      ...base,
      borderRadius: '12px',
      border: '2px solid #e9ecef',
      minHeight: '48px',
      fontSize: '1rem',
      backgroundColor: 'white'
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected ? '#667eea' : state.isFocused ? '#f3f4f6' : 'white',
      color: state.isSelected ? 'white' : 'black',
      padding: '10px 12px',
      cursor: 'pointer'
    }),
    menuList: (base) => ({
      ...base,
      maxHeight: '250px'
    }),
    singleValue: (base) => ({
      ...base,
      color: '#212529'
    })
  };
  const filteredAssignments = userRoles.filter(assignment =>
    assignment.loginId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    assignment.roleCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    assignment.centreCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedAssignments = sortConfig.key ? [...filteredAssignments].sort((a, b) => {
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    if (typeof aVal === 'string') {
      return sortConfig.direction === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
  }) : filteredAssignments;

  const paginatedAssignments = sortedAssignments.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(sortedAssignments.length / itemsPerPage);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    setCurrentPage(1);
  };

  const getRoleName = (roleCode) => {
    const role = roles.find(r => r.roleCode === roleCode);
    return role?.roleDescription || roleCode;
  };

  const getCentreName = (centreCode) => {
    if (centreCode === 'All') return 'All Centres';
    const centre = centres.find(c => c.centreCode === centreCode);
    return centre ? centre.centreName : centreCode;
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }} className="py-4">
      <div className="container-fluid px-4">
        {/* Header */}
        <div className="row mb-5">
          <div className="col-md-8">
            <h1 className="fw-bold text-dark mb-2" style={{ fontSize: '2.5rem' }}>User Role Assignment</h1>
            <p className="text-muted fs-5">Assign roles to users by login ID</p>
          </div>
          <div className="col-md-4 d-flex align-items-center justify-content-end">
            <button
              className="btn btn-primary btn-lg rounded-pill px-4 shadow-sm"
              onClick={handleAdd}
              style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}
            >
              <Plus size={20} className="me-2" />
              Assign Role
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
            {/* Search */}
            <div className="p-4 border-bottom" style={{ background: '#f8f9fa' }}>
              <div className="input-group">
                <span className="input-group-text rounded-start-2xl" style={{ border: '2px solid #e9ecef', background: 'white' }}>
                  <Search size={18} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control rounded-end-2xl"
                  placeholder="Search by login ID, role, or centre..."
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
                <p className="mt-3 text-muted">Loading role assignments...</p>
              </div>
            ) : paginatedAssignments.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted fs-5">{searchTerm ? 'No assignments found' : 'No role assignments found yet.'}</p>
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
                          <td className="px-4 py-3"><small>{getRoleName(assignment.roleCode)}</small></td>
                          <td className="px-4 py-3"><span className="badge bg-secondary">{getCentreName(assignment.centreCode)}</span></td>
                          <td className="px-4 py-3"><small className="text-muted">{assignment.fromDate || '-'}</small></td>
                          <td className="px-4 py-3"><small className="text-muted">{assignment.toDate || '-'}</small></td>
                          <td className="px-4 py-3 text-center">
                            <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(assignment)}>
                              <Edit size={16} />
                            </button>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => setShowDeleteConfirm(assignment)}>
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

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content rounded-3xl border-0 shadow-xl">
              <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }} className="modal-header border-0 text-white rounded-top-3xl">
                <h5 className="modal-title fw-bold fs-5">
                  {modalMode === 'add' ? '➕ Assign New Role' : '✏️ Edit Role Assignment'}
                </h5>
                <button onClick={() => setShowModal(false)} className="btn-close btn-close-white"></button>
              </div>
              <div className="modal-body p-5">
                <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                  {/* Login ID */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      Login ID <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control form-control-lg rounded-2xl ${validationErrors.loginId ? 'is-invalid' : ''}`}
                      placeholder="Enter employee ID"
                      value={formData.loginId}
                      onChange={handleInputChange}
                      name="loginId"
                      disabled={modalMode === 'edit'}
                      style={{ border: '2px solid #e9ecef' }}
                    />
                    {validationErrors.loginId && <div className="invalid-feedback d-block">{validationErrors.loginId}</div>}
                  </div>

                  {/* Role */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      Role <span className="text-danger">*</span>
                    </label>
                    <Select
                      options={roleOptions}
                      value={roleOptions.find(opt => opt.value === formData.roleCode) || null}
                      onChange={handleRoleSelectChange}
                      isDisabled={modalMode === 'edit'}
                      isClearable
                      isSearchable
                      placeholder="-- Select Role --"
                      styles={customSelectStyles}
                    />
                    {validationErrors.roleCode && <div className="invalid-feedback d-block" style={{display: 'block'}}>{validationErrors.roleCode}</div>}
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
                    {formData.roleCode === 'ADM' ? (
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-2xl"
                        value="All Centres"
                        disabled
                        style={{ border: '2px solid #e9ecef', backgroundColor: '#f8f9fa' }}
                      />
                    ) : (
                      <>
                        <Select
                          options={centreOptions}
                          value={centreOptions.find(opt => opt.value === formData.centreCode) || null}
                          onChange={handleCentreSelectChange}
                          isClearable
                          isSearchable
                          placeholder="-- Select Centre --"
                          styles={customSelectStyles}
                        />
                        {validationErrors.centreCode && <div className="invalid-feedback d-block" style={{display: 'block'}}>{validationErrors.centreCode}</div>}
                      </>
                    )}
                  </div>

                  {/* From Date */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      From Date <span className="text-danger">*</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-lg rounded-2xl ${validationErrors.fromDate ? 'is-invalid' : ''}`}
                      value={formData.fromDate}
                      onChange={handleInputChange}
                      name="fromDate"
                      style={{ border: '2px solid #e9ecef' }}
                    />
                    {validationErrors.fromDate && <div className="invalid-feedback d-block">{validationErrors.fromDate}</div>}
                  </div>

                  {/* To Date */}
                  <div className="mb-4">
                    <label className="form-label fw-bold text-dark">
                      To Date <span className="text-muted">(Optional)</span>
                    </label>
                    <input
                      type="date"
                      className={`form-control form-control-lg rounded-2xl ${validationErrors.toDate ? 'is-invalid' : ''}`}
                      value={formData.toDate}
                      onChange={handleInputChange}
                      name="toDate"
                      style={{ border: '2px solid #e9ecef' }}
                    />
                    {validationErrors.toDate && <div className="invalid-feedback d-block">{validationErrors.toDate}</div>}
                  </div>
                </form>
              </div>
              <div className="modal-footer border-0 p-4" style={{ backgroundColor: '#f8f9fa' }}>
                <button className="btn btn-secondary btn-lg rounded-pill px-4" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary btn-lg rounded-pill px-4" onClick={handleSubmit} disabled={submitting} style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
                  {submitting ? <><Loader size={16} className="me-2" /> Saving...</> : (modalMode === 'add' ? 'Assign Role' : 'Update Assignment')}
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
            <div className="modal-content rounded-3xl border-0 shadow-xl">
              <div className="modal-body text-center p-5">
                <AlertCircle size={60} className="text-danger mx-auto mb-4" />
                <h5 className="fw-bold text-dark mb-2 fs-5">Revoke Role Assignment?</h5>
                <p className="text-muted">Are you sure you want to revoke the <strong>{showDeleteConfirm.roleCode}</strong> role from <strong>{showDeleteConfirm.loginId}</strong>?</p>
              </div>
              <div className="modal-footer border-0 p-4" style={{ backgroundColor: '#f8f9fa' }}>
                <button className="btn btn-secondary btn-lg rounded-pill px-4" onClick={() => setShowDeleteConfirm(null)}>Cancel</button>
                <button className="btn btn-danger btn-lg rounded-pill px-4" onClick={() => handleDelete(showDeleteConfirm.loginId, showDeleteConfirm.roleCode, showDeleteConfirm.centreCode)} disabled={submitting}>
                  {submitting ? <><Loader size={16} className="me-2" /> Revoking...</> : 'Revoke'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserRoleAssignmentPage;
