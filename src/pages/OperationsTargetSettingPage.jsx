// OPERATIONAL DATA ENTRY - TARGET SETTING PAGE (Backend Integrated)
// This is a new, completely redesigned page with table-based entry

/* Lines 1-3 */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Edit, Trash2, CheckCircle, ChevronDown, ChevronRight, X, Search, Loader, AlertCircle, Bell, Check, AlertTriangle, Info, UploadCloud, FileSpreadsheet, Printer, Eraser, RotateCcw } from 'lucide-react';
import CreatableSelect from 'react-select/creatable';
import Swal from 'sweetalert2';
import { API_ENDPOINTS } from '../services/api.config';
import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';


// 1. Initialize fonts correctly to avoid the "vfs undefined" error
pdfMake.vfs = pdfFonts.pdfMake ? pdfFonts.pdfMake.vfs : pdfFonts.vfs;
// Add enhanced animations and styles for better UI
const pulseStyle = `
  /* Compact SweetAlert styling */
  .compact-swal-popup {
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  .compact-swal-title {
    font-size: 1.2rem;
    margin-bottom: 0.8rem;
    font-weight: 600;
  }
  .compact-swal-button {
    font-size: 0.9rem;
    padding: 0.5rem 1rem;
    border-radius: 4px;
  }

  @keyframes pulse {
    0% {
      box-shadow: 0 0 8px rgba(40, 167, 69, 0.6);
    }
    50% {
      box-shadow: 0 0 16px rgba(40, 167, 69, 0.8);
    }
    100% {
      box-shadow: 0 0 8px rgba(40, 167, 69, 0.6);
    }
  }
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes slideInRight {
    from {
      opacity: 0;
      transform: translateX(400px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  /* Sticky table header styles */
  .sticky-table-header {
    position: sticky;
    top: 0;
    z-index: 10;
    background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  
  /* Table enhancements */
  .enhanced-table {
    border-collapse: separate;
    border-spacing: 0;
  }
  
  .enhanced-table tbody tr:hover {
    background-color: #f0f8ff !important;
    transition: background-color 0.2s ease-in-out;
  }
  
  /* Form control enhancements */
  .form-control-modern, .form-select-modern {
    border-radius: 6px;
    border: 1px solid #ddd;
    transition: all 0.3s ease;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }
  
  .form-control-modern:focus, .form-select-modern:focus {
    border-color: #0066cc;
    box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
    outline: none;
  }
  
  /* Badge enhancements */
  .badge-modern {
    border-radius: 20px;
    padding: 0.4rem 0.8rem;
    font-weight: 500;
    font-size: 0.85rem;
  }
`;

// Inject styles into document head
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = pulseStyle;
  document.head.appendChild(style);
}

// ===== SWEETALERT NOTIFICATION HELPER =====
// SweetAlert is used instead of custom toast system for consistent alerts

const OperationsTargetSettingPage = ({ user, selectedRole, selectedCentre, selectedStage, roleCentreMap }) => {
  // Convert system error messages to user-readable format
  const getUserReadableMessage = (errorMessage) => {
    if (!errorMessage) return 'Something went wrong. Please try again.';
    
    const errorMap = {
      'Already exists': 'This entry already exists in the system.',
      'Failed to fetch': 'Unable to load data from server. Please try again.',
      'Network error': 'Network connection error. Please check your internet.',
      'Unauthorized': 'You do not have permission to perform this action.',
      'Forbidden': 'Access denied. Please contact your administrator.',
      '404': 'The requested resource was not found.',
      '500': 'Server error. Please try again later or contact support.',
      'Invalid': 'Some required fields are invalid or empty.',
      'Required': 'Some mandatory fields are missing.',
      'must be greater than': 'Values must be in correct order.',
      'must be less than': 'Values must be in correct order.'
    };
    
    // Check for known error patterns
    for (const [key, message] of Object.entries(errorMap)) {
      if (errorMessage.toLowerCase().includes(key.toLowerCase())) {
        return message;
      }
    }
    
    // For database-like errors, provide generic message
    if (errorMessage.includes('Constraint') || errorMessage.includes('FOREIGN KEY')) {
      return 'Invalid data reference. Please ensure all required fields are properly selected.';
    }
    
    // Truncate very long error messages
    if (errorMessage.length > 150) {
      return 'An error occurred. Please try again or contact support if the problem persists.';
    }
    
    return errorMessage;
  };
  
  
  // SweetAlert notification helper function with clickable buttons
  const showAlert = useCallback((message, type = 'info', title = '') => {
    const config = {
      title: title || (type === 'success' ? 'Success!' : type === 'error' ? 'Error!' : type === 'warning' ? 'Warning!' : 'Info'),
      text: message,
      icon: type,
      confirmButtonColor: type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : type === 'warning' ? '#ffc107' : '#0066cc',
      confirmButtonText: 'OK',
      toast: false,
      position: 'center',
      showConfirmButton: true,
      allowOutsideClick: true,
      allowEscapeKey: true,
      width: '400px',
      padding: '1.5rem',
      customClass: {
        popup: 'compact-swal-popup',
        title: 'compact-swal-title',
        confirmButton: 'compact-swal-button'
      }
    };
    Swal.fire(config);
  }, []);

  // SweetAlert confirmation dialog for user actions (Edit/Delete)
  const showConfirmAlert = useCallback((title, message) => {
    return Swal.fire({
      title: title,
      text: message,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0066cc',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, Proceed',
      cancelButtonText: 'Cancel',
      width: '420px',
      padding: '1.5rem',
      customClass: {
        popup: 'compact-swal-popup',
        title: 'compact-swal-title',
        confirmButton: 'compact-swal-button',
        cancelButton: 'compact-swal-button'
      }
    });
  }, []);

  // State Management
  const [operation, setOperation] = useState('TARGET_SETTING');
  const [selectedFY, setSelectedFY] = useState(''); // Will be set from first stage's FY
  const [centrecode, setCentrecode] = useState(''); // Will be populated from user roles/permissions
  const [userRoles, setUserRoles] = useState([]); // Roles assigned to user
  const [stages, setStages] = useState([]); // Store stages fetched from API
  const [loadingStages, setLoadingStages] = useState(false); // Track stages loading state
  const [availableFinancialYears, setAvailableFinancialYears] = useState([]); // Unique FYs from stages API
  const [userRole, setUserRole] = useState(''); // Single role (APR = Approver, EMP = Employee)
  const [userid, setUserid] = useState('USER001'); // Default user ID (can be fetched from session/context)
  const [assignedCentre, setAssignedCentre] = useState(null);
  const [centres, setCentres] = useState([]);
  const [objectives, setObjectives] = useState([]);
  const [actions, setActions] = useState({});
  const [successIndicators, setSuccessIndicators] = useState({});
  const [weights, setWeights] = useState({});
  const [totalWeights, setTotalWeights] = useState({}); // Store total weight per objective (sum of weightperunitofactivity)
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approveRejectDone, setApproveRejectDone] = useState(false); // Track if approve/reject all has been executed
  const [error, setError] = useState(null);
  const [unitDatatypes, setUnitDatatypes] = useState([]); // Active unit datatypes from backend
  const [expandedObjectives, setExpandedObjectives] = useState({}); // Track which objectives are expanded
  const [isFormSubmitted, setIsFormSubmitted] = useState(false); // Track if form is already submitted (statuscode T02)
  
  // Ref to track if initial load has been completed (prevents infinite refresh loop)
  const initialLoadCompleted = useRef(false);
  
  // Approver-specific state
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [remarksData, setRemarksData] = useState({ rowId: null, remarks: '' });
  // const isApprover = userRole === 'APR'; // Approver has separate page
  
  // Action creation state
  const [showActionModal, setShowActionModal] = useState(false);
  const [newActionObjective, setNewActionObjective] = useState(''); // Which objective is creating action
  const [newActionForm, setNewActionForm] = useState({
    actiondescription: '',
    actionname: ''
  });
  const [inlineActionRows, setInlineActionRows] = useState({}); // Track which rows are showing inline action form

  // Tooltip error state
  const [tooltipError, setTooltipError] = useState(null); // { rowId, field, message }

  // Action input values state - tracks what user is typing in action field
  const [actionInputValues, setActionInputValues] = useState({});

  // Success Indicator input values state - tracks what user is typing in SI field
  const [siInputValues, setSIInputValues] = useState({});

  // 032X Success Indicator Modal state
  const [showSI032XModal, setShowSI032XModal] = useState(false);
  const [si032XModalData, setSI032XModalData] = useState({
    rowId: null,
    objectCode: null,
    actionCode: 'null',
    description: '',
    type: '',
    weight: ''
  });

  // PDF generation state - tracks if PDF is being generated
  const [isPDFGenerating, setIsPDFGenerating] = useState(false);

  // Minimum weight threshold state
  const [minimumWeightThreshold, setMinimumWeightThreshold] = useState(null);
  
  // Track if no records found for dependent/achievement stages
  const [noRecordsFoundForStage, setNoRecordsFoundForStage] = useState(false);

  // Extract unique financial years from ENABLED stages only (Dynamic - no hardcoding)
  // This creates a list based on actual available and ACTIVE stages from backend
  useEffect(() => {
    if (stages && stages.length > 0) {
      // Filter only enabled/active stages, then extract their financial years
      const enabledStages = stages.filter(stage => isStageActive(stage.fromdate, stage.todate));
      const uniqueFYs = [...new Set(enabledStages.map(stage => stage.financialyear))].sort().reverse();
      setAvailableFinancialYears(uniqueFYs);
      
      // Set selectedFY to first available FY from enabled stages if not already set or if invalid
      if ((!selectedFY || selectedFY === '') && uniqueFYs.length > 0) {
        setSelectedFY(uniqueFYs[0]);
      //  // console.log(`✅ [FY] Set selectedFY to first enabled stage FY: ${uniqueFYs[0]}`);
      }
      
     // // console.log(`✅ [FY] Extracted ${uniqueFYs.length} unique financial years from ${enabledStages.length} enabled stages:`, uniqueFYs);
    }
  }, [stages]);

  // Set default operation to Achievement of Target stage if available and enabled
  // If both Target Setting and Achievement are enabled, default to Achievement
  // Otherwise, default to first enabled stage
  useEffect(() => {
    if (stages && stages.length > 0) {
      // Find first Achievement stage that is active
      const achievementStageIndex = stages.findIndex(stage => 
        isStageActive(stage.fromdate, stage.todate) &&
        (stage.stagesdescription?.toLowerCase().includes('achievement') || 
         stage.stagesid?.match(/^STG[2-9]/))
      );
      
      // Find first Target Setting stage that is active
      const targetSettingStageIndex = stages.findIndex(stage => 
        isStageActive(stage.fromdate, stage.todate) &&
        (stage.stagesdescription?.toLowerCase().includes('target') || 
         stage.stagesid === 'STG1')
      );
      
      // Set default operation
      if (achievementStageIndex !== -1) {
        // If Achievement stage is enabled, make it default
        const defaultOperation = `STAGE_${achievementStageIndex}`;
        setOperation(defaultOperation);
        // // console.log(`✅ [DEFAULT OP] Set to Achievement of Target (Index: ${achievementStageIndex})`);
      } else if (targetSettingStageIndex !== -1) {
        // Otherwise, default to Target Setting stage
        const defaultOperation = `STAGE_${targetSettingStageIndex}`;
        setOperation(defaultOperation);
        // // console.log(`✅ [DEFAULT OP] Set to Target Setting (Index: ${targetSettingStageIndex})`);
      } else if (stages.length > 0) {
        // Otherwise, default to first stage
        const defaultOperation = `STAGE_0`;
        setOperation(defaultOperation);
        // // console.log(`✅ [DEFAULT OP] Set to first available stage (Index: 0)`);
      }
    }
  }, [stages]);

  // Fetch Objectives and user roles on component mount
  useEffect(() => {
    if (!initialLoadCompleted.current) {
      fetchObjectives();
      fetchStages();
      initializeUserFromLocalStorage();
      initialLoadCompleted.current = true; // Mark initial load as complete
      
      // Initialize Bootstrap tooltips
      if (window.$ && window.$.fn.tooltip) {
        window.$('[data-toggle="tooltip"]').tooltip({
          trigger: 'hover',
          placement: 'bottom',
          delay: { show: 500, hide: 100 }
        });
      }
    }
  }, []);

  // Effect to handle selectedCentre prop changes (when user switches roles from RoleSelectionScreen or Sidebar)
  useEffect(() => {
    if (selectedCentre && selectedCentre.trim() !== '') {
      console.log('📍 OperationsTargetSettingPage - selectedCentre changed to:', selectedCentre);
      console.log('🔑 roleCentreMap:', roleCentreMap);
      console.log('📊 selectedRole:', selectedRole);
      
      // If roleCentreMap is available, use it to get the correct centre for the role
      if (roleCentreMap && selectedRole && roleCentreMap[selectedRole]) {
        const centreForRole = roleCentreMap[selectedRole][0];
        console.log(`✅ Found centre for role ${selectedRole} in mapping: ${centreForRole}`);
        setCentrecode(centreForRole);
      } else {
        // Fallback to the prop value if mapping not available
        console.log(`⚠️ No mapping found for role ${selectedRole}, using prop value: ${selectedCentre}`);
        setCentrecode(selectedCentre);
      }
    }
  }, [selectedCentre, selectedRole, roleCentreMap]);

  // Effect to sync userRole state when selectedRole prop changes (role switching)
  useEffect(() => {
    if (selectedRole && selectedRole.trim() !== '') {
      console.log('🔄 selectedRole prop changed to:', selectedRole);
      console.log('📊 Updating userRole state from:', userRole, 'to:', selectedRole);
      setUserRole(selectedRole);
      console.log('✅ userRole state updated to:', selectedRole);
    }
  }, [selectedRole]);

  // Initialize user data from localStorage (set by App.jsx on login)
  const initializeUserFromLocalStorage = () => {
    try {
      // Read loginId and centre codes from localStorage set by App.jsx during authentication
      const loginId = localStorage.getItem('loginId');
      const centreCodeFromStorage = localStorage.getItem('centreCode'); // Comma-separated string
      const centreCodesArrayFromStorage = localStorage.getItem('centreCodesArray'); // JSON array
      const userRoleFromStorage = localStorage.getItem('userRole'); // User role (APR, EMP, etc)
      
      // // // // console.log('🔑 Retrieved from localStorage - User:', loginId, '| Centre:', centreCodeFromStorage, '| Role:', userRoleFromStorage);

      // Set userid and role
      setUserid(loginId);
      setUserRole(userRoleFromStorage || '');
      console.log('📋 Set userRole from localStorage to:', userRoleFromStorage || '(empty)');
      
      // Parse centreCodesArray if available (takes priority over centreCode string)
      let parsedCentreArray = null;
      try {
        if (centreCodesArrayFromStorage) {
          parsedCentreArray = JSON.parse(centreCodesArrayFromStorage);
          // // // // console.log('📍 Parsed centre codes array:', parsedCentreArray);
        }
      } catch (parseErr) {
        console.warn('Failed to parse centreCodesArray:', parseErr);
      }

      // Use parsed array if available, otherwise fallback to parsing the comma-separated string
      if (parsedCentreArray && Array.isArray(parsedCentreArray) && parsedCentreArray.length > 0) {
        setAssignedCentre(parsedCentreArray);
      } else if (centreCodeFromStorage && (centreCodeFromStorage.includes(',') || centreCodeFromStorage.includes('|') || centreCodeFromStorage.includes(';'))) {
        const separators = /[,|;]+/;
        const codes = centreCodeFromStorage.split(separators).map(c => c.trim()).filter(Boolean);
        setAssignedCentre(codes);
      } else {
        setAssignedCentre(centreCodeFromStorage);
      }

      // Normalize centre assignment: if 'All' or 'ALL', allow selection; otherwise pre-fill or force selection
      if (String(centreCodeFromStorage).toUpperCase() === 'ALL') {
        setCentrecode(''); // Allow user to select from all centres
      } else if (parsedCentreArray?.length > 1 || (centreCodeFromStorage && (centreCodeFromStorage.includes(',') || centreCodeFromStorage.includes('|') || centreCodeFromStorage.includes(';')))) {
        // Multiple assigned centres -> force user to pick one
        setCentrecode('');
      } else {
        setCentrecode(centreCodeFromStorage);
      }

      // // // // console.log('👤 Initialized from localStorage - User:', loginId, '| Centre(s):', centreCodeFromStorage);
      
      // Fetch centres list for dropdown
      fetchCentres();
      // Fetch unit datatypes for Type dropdown
      fetchUnitDatatypes();
    } catch (err) {
      console.error('Failed to initialize user from localStorage:', err);
      setUserid('USER001');
      setCentrecode('01');
    }
  };

  // Fetch all centres from backend
  // API returns: { centrecode, centrelongname, centreshortname, ... }
  const fetchCentres = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.CENTRES);
      if (!res.ok) throw new Error('Failed to fetch centres');
      const data = await res.json();
      // // // // console.log('✅ Fetched Centres:', data);
      // Centres array with fields: centrecode (lowercase), centreshortname, centrelongname
      setCentres(data || []);
    } catch (err) {
      console.error('Failed to load centres:', err);
      setCentres([]);
    }
  };

  // Fetch active unit datatypes from backend (todate is null or empty means active)
  // API returns: { unitdatatypecode, unitdatatypecodedescription, dbdatatype, todate, ... }
  const fetchUnitDatatypes = async () => {
    try {
      // // console.log('🔄 [INIT] Fetching unit datatypes from API...');
      const res = await fetch(API_ENDPOINTS.UNIT_DATATYPES);
      if (!res.ok) throw new Error('Failed to fetch unit datatypes');
      const data = await res.json();
      // Filter only active types (where todate is null or empty)
      const activeTypes = (data || []).filter(type => !type.todate || type.todate.trim() === '');
      // // console.log('✅ [INIT] Unit Datatypes Loaded:', activeTypes.map(t => ({ code: t.unitdatatypecode, desc: t.unitdatatypecodedescription })));
      setUnitDatatypes(activeTypes);
    } catch (err) {
      console.error('Failed to load unit datatypes:', err);
      setUnitDatatypes([]);
    }
  };

  // When objectives load, create rows for each objective
  useEffect(() => {
    if (objectives.length > 0) {
      const newRows = objectives.map(obj => {
        const hasMultipleEntries = obj.multipleentries === 'Yes';
        const hasPredefinedActions = obj.predefinedactions === 'Yes';
        
        // // // // console.log(`📊 ${obj.objectivecode}: multipleEntries=${hasMultipleEntries}, predefinedActions=${hasPredefinedActions}`);
        
        return {
          id: `obj_${obj.objectivecode}`,
          objectCode: obj.objectivecode,
          objectDescription: obj.objectivedescription,
          // Metadata from API
          mandatory: obj.mandatory,
          multipleEntries: hasMultipleEntries,
          predefinedParameters: obj.predefinedparameters === 'Yes',
          predefinedReferenceValues: obj.predefinedreferencevalues === 'Yes',
          changeInTargetCriteria: obj.changeintargetcriteria === 'Yes',
          predefinedActions: hasPredefinedActions,
          weightPeriod: obj.weightperinitofactivity,
          unit: obj.unit,
          unitPreferred: obj.unitpreferred,
          // Entry fields
          actionCode: '',
          actionName: '',
          successIndicatorCode: '',
          siName: '',
          siDescription: '',
          weightInfo: null,
          selectedWeightType: null,  // User's selected weight type (can differ from default)
          targetValue: '',  // Target value (dynamically rendered based on weight type)
          excellent: '',
          veryGood: '',
          good: '',
          fair: '',
          poor: '',
          isEditing: true,
          isSaved: false,
          hasChanges: false,  // Track if row has unsaved changes after being saved
          originalValues: null,  // Store original values when entering edit mode
          // Approver-specific fields
          approvalStatus: 'PENDING',  // PENDING, APPROVED, REJECTED
          remarksofcentres: '',  // Remarks for rejection or approval
          approvedBy: null,  // User ID of approver
          approvedAt: null  // Timestamp of approval/rejection
        };
      });
      setRows(newRows);
      // Auto-fetch actions and weights for each objective
      objectives.forEach(obj => {
        fetchActions(obj.objectivecode);
        fetchWeightAndUpdateRow(obj.objectivecode);
      });
    }
  }, [objectives]);

  // Auto-select default action and fetch SI options when actions load
  // For multi-entry objectives, DO NOT pre-create extra rows - only create when user clicks 'Add Entry'
  // Single-entry objectives get their rows from fetchExistingTargetData API call
  useEffect(() => {
    if (Object.keys(actions).length > 0) {
      setRows(prev => {
        const updated = [...prev];
        
        // For single-entry objectives, populate the first row with default action
        objectives.forEach(obj => {
          const isMultiEntry = obj.multipleentries === 'Yes';

          // Only auto-select default action for SINGLE-ENTRY objectives (multipleEntries === 'No')
          if (!isMultiEntry) {
            const availableActions = (actions[obj.objectivecode] || []).filter(a => !a.actioncode.includes('XX'));
            // Update existing rows with default action code if empty
            for (let row of updated) {
              if (row.objectCode === obj.objectivecode && !row.actionCode && availableActions.length > 0) {
                const defaultAction = availableActions[0];
                row.actionCode = defaultAction.actioncode;
                row.actionName = defaultAction.actiondescription;
                fetchSuccessIndicators(row.objectCode, defaultAction.actioncode);
              }
            }
          }
        });
        
        return updated;
      });
    }
  }, [actions]);

  // Set default selectedWeightType when weights load
  useEffect(() => {
    if (Object.keys(weights).length > 0) {
      setRows(prev => {
        const updated = [...prev];
        for (let row of updated) {
          if (weights[row.objectCode] && !row.selectedWeightType) {
            row.selectedWeightType = weights[row.objectCode].weightType;
          }
        }
        return updated;
      });
    }
  }, [weights]);

  // Load existing saved data for single-entry objectives
  useEffect(() => {
    if (objectives.length > 0) {
      objectives.forEach(obj => {
        // Only fetch for single-entry objectives (multipleentries === 'No')
        if (obj.multipleentries === 'No') {
          fetchExistingTargetData(obj.objectivecode);
        }
      });
    }
  }, [objectives, selectedFY]);

  // Fetch Success Indicators for ALL objectives when objectives load
  // This makes SI dropdown always available without depending on action code selection
  useEffect(() => {
    if (objectives.length > 0) {
      // // // // console.log('🔄 Fetching Success Indicators for all objectives...');
      objectives.forEach(obj => {
        fetchSuccessIndicators(obj.objectivecode);  // Fetch for objective only, no actionCode
      });
    }
  }, [objectives]);

  // Update Bootstrap tooltips when error state changes
  useEffect(() => {
    if (window.$ && window.$.fn.tooltip) {
      // Destroy existing tooltips
      window.$('[data-toggle="tooltip"]').tooltip('dispose');
      // Reinitialize with updated content
      window.$('[data-toggle="tooltip"]').tooltip({
        trigger: 'hover',
        placement: 'bottom',
        delay: { show: 500, hide: 100 }
      });
    }
  }, [tooltipError]);

  // ===== DYNAMIC TOTAL WEIGHT CALCULATION =====
  // Update total weights whenever rows change (real-time calculation)
  // This ensures dynamic total weight values appear immediately and on page refresh
  useEffect(() => {
    const updatedTotalWeights = {};
    objectives.forEach(obj => {
      // Call calculateTotalWeightForObjective to ensure dynamic calculation
      const totalWeight = calculateTotalWeightForObjective(obj.objectivecode);
      // Always set the value (even if 0) so badge displays for all objectives
      if(totalWeight !== undefined && totalWeight !== null){
        updatedTotalWeights[obj.objectivecode] = totalWeight;
      }
    });
    setTotalWeights(updatedTotalWeights);
  }, [rows, objectives]);

  // ===== CHECK FOR T02 STATUSCODE (SUBMITTED STAGE) =====
  // Lock form if any row has statuscode = T02 (already submitted)
  useEffect(() => {
    if (rows && rows.length > 0) {
      const hasT02Status = rows.some(row => row.statuscode === 'T02');
      if (hasT02Status) {
        setIsFormSubmitted(true);
       // showAlert('This form has already been submitted (T02 status). Form is now locked.', 'info', 'Form Locked');
        // // // // console.log('🔒 Form locked - Status T02 detected (submitted stage)');
      } else {
        setIsFormSubmitted(false);
      }
    }
  }, [rows, centrecode, selectedFY]);

  // ===== AUTO-LOAD SAVED ROWS WHEN CENTRE OR FINANCIAL YEAR CHANGES =====
  // This ensures the form is frozen on initial load if previously submitted
  useEffect(() => {
    // Only load if initial setup is complete and centre is selected
    if (!initialLoadCompleted.current || !centrecode || !selectedFY || centrecode.trim() === '') {
      return;
    }
    
    // 🔍 CRITICAL CHECK: unitDatatypes must be loaded before fetching saved rows
    if (unitDatatypes.length === 0) {
      console.warn(`⏳ [REFRESH] Waiting for unitDatatypes to load... (currently: ${unitDatatypes.length})`);
      return;  // Skip this execution, will re-run when unitDatatypes is available
    }
    
    // // console.log(`\n🔄🔄🔄 [REFRESH] Centre or FY changed`);
    // // console.log(`   Centre: ${centrecode} | FY: ${selectedFY}`);
    // // console.log(`   unitDatatypes ready: ${unitDatatypes.length} types loaded`);
    if (unitDatatypes.length > 0) {
      // // console.log(`   Types: ${unitDatatypes.map(t => `${t.unitdatatypecode}=${t.unitdatatypecodedescription}`).join(', ')}`);
    }
    
    // Get current stage information based on operation value (STAGE_0, STAGE_1, etc.)
    let currentStage = null;
    if (operation && operation.startsWith('STAGE_')) {
      const stageIndex = parseInt(operation.replace('STAGE_', ''));
      currentStage = stages[stageIndex] || null;
    }
    
    // // console.log(`   Current Stage: ${currentStage?.stagesid || 'None'} (${currentStage?.stagesdescription || 'Not selected'})`);
    
    fetchSavedRowsForCentre(centrecode, selectedFY, currentStage).then(result => {
      const { savedRows, isNoRecordsForDependentStage } = result;
      // // console.log(`📦 [REFRESH] Fetched ${savedRows.length} saved rows from API`);
      // // console.log(`   isNoRecordsForDependentStage: ${isNoRecordsForDependentStage}`);
      
      // 🔍 FILTER ROWS BASED ON USER ROLE
      // APR (Approver) should only see T02 (Submitted), T03 (Resubmitted), and T04 (Approved) targets
      let filteredSavedRows = savedRows;
      if (userRole === 'APR') {
        filteredSavedRows = savedRows.filter(row => {
          const statuscode = row.statuscode || 'T01';
          return statuscode === 'T02' || statuscode === 'T03' || statuscode === 'T04';
        });
        // // console.log(`🔍 [APR FILTER] Filtered from ${savedRows.length} to ${filteredSavedRows.length} rows (T02, T03, T04 only)`);
      }
      
      // Set the flag for template display control
      setNoRecordsFoundForStage(isNoRecordsForDependentStage);
      
      // Replace existing saved rows with newly fetched ones
      setRows(prev => {
        const templateRows = prev.filter(r => !r.isSaved);
        const newRows = [...filteredSavedRows, ...templateRows];
        // // // // console.log(`📋 Updated rows: ${newRows.length} total (${filteredSavedRows.length} saved + ${templateRows.length} template)`);
        return newRows;
      });
      
      // ✅ AUTO-EXPAND ALL OBJECTIVES WITH SAVED ROWS ON REFRESH
      if (filteredSavedRows.length > 0) {
        const objectivesWithSaved = [...new Set(filteredSavedRows.map(r => r.objectCode))];
        setExpandedObjectives(prev => {
          const updated = { ...prev };
          objectivesWithSaved.forEach(objCode => {
            updated[objCode] = true; // Auto-expand objectives with saved rows
          });
          return updated;
        });
        // // // // console.log(`📊 Auto-expanded ${objectivesWithSaved.length} objectives with saved data`, objectivesWithSaved);
      }
      
      // ✅ AUTO-EXPAND OBJECTIVES WITH T02 STATUS (SUBMITTED ROWS)
      const t02Rows = filteredSavedRows.filter(row => row.statuscode === 'T02');
      if (t02Rows.length > 0) {
        const t02Objectives = [...new Set(t02Rows.map(r => r.objectCode))];
        setExpandedObjectives(prev => {
          const updated = { ...prev };
          t02Objectives.forEach(objCode => {
            updated[objCode] = true; // Auto-expand objectives with T02 (submitted) rows
          });
          return updated;
        });
        // // // // console.log('📤 Auto-expanded objectives with submitted rows:', t02Objectives);
      }
      
      // ✅ CHECK IF ANY SAVED ROWS HAVE T02 STATUS (SUBMITTED) AND FREEZE FORM
      const hasT02Status = savedRows.some(row => row.statuscode === 'T02');
      if (hasT02Status) {
        setIsFormSubmitted(true);
        // // // // console.log('🔒 Form locked - Status T02 detected in saved rows');
      } else {
        setIsFormSubmitted(false);
      }
      
      // ✅ RECALCULATE TOTAL WEIGHTS FOR ALL OBJECTIVES (fixes single-entry objectives issue)
      // Use savedRows directly since that's what was just loaded from backend
      const updatedTotalWeights = {};
      // console.log(`\n📥 [DATA LOADING] Recalculating weights for ${objectives.length} objectives`);
      objectives.forEach(obj => {
        // Calculate using savedRows which are the newly loaded rows
        // IMPORTANT: EXCLUDE rows with target value = 0 or empty/null
        const relevantRows = savedRows.filter(r => {
          if (r.objectCode !== obj.objectivecode) return false;
          if (!r.isSaved) return false;
          
          // Convert to number for comparison - works for both date strings and numeric values
          const numValue = typeof r.targetValue === 'number' 
            ? r.targetValue 
            : parseFloat(r.targetValue || '0');
          
          // For date types (D01), also check that it's not "0" string
          if (r.selectedWeightType === 'D01') {
            const dateVal = String(r.targetValue || '').trim();
            const isZeroValue = dateVal === '0' || numValue === 0;
            const isIncluded = dateVal.length > 0 && !isZeroValue && !isNaN(numValue) && numValue > 0;
            // console.log(`   [LOAD] ${obj.objectivecode} - Row ${r.id}: Type D01, TargetVal="${r.targetValue}", NumVal=${numValue}, IsZero=${isZeroValue}, Include=${isIncluded}`);
            return isIncluded;
          }
          
          // For numeric types, MUST be > 0 (exclude 0, null, undefined, empty)
          const isIncluded = numValue > 0 && !isNaN(numValue);
          // console.log(`   [LOAD] ${obj.objectivecode} - Row ${r.id}: TargetVal=${r.targetValue}, NumVal=${numValue}, Weight=${r.weightperunitofactivity}, Include=${isIncluded}`);
          
          // Return false if value is 0, NaN, negative, or null
          return isIncluded;
        });
        
        const totalWeight = relevantRows.reduce((sum, r) => {
          let weight = 0;
          if (r.weightperunitofactivity && typeof r.weightperunitofactivity === 'number') {
            weight = r.weightperunitofactivity;
          }
          // console.log(`     Adding: ${weight} | Sum: ${sum + weight}`);
          return sum + weight;
        }, 0);
        updatedTotalWeights[obj.objectivecode] = totalWeight.toFixed(2);
        // console.log(`   ✅ ${obj.objectivecode}: ${relevantRows.length} rows | Total: ${totalWeight.toFixed(2)}`);
      });
      setTotalWeights(updatedTotalWeights);
      // console.log(`📊 [DATA LOADING] Weights updated:`, updatedTotalWeights);
    });
  }, [centrecode, selectedFY, objectives, unitDatatypes]);

  // ===== FETCH MINIMUM WEIGHT THRESHOLD =====
  // Fetch the minimum weight threshold whenever centre code or financial year changes
  useEffect(() => {
    if (!centrecode || centrecode.trim() === '' || !selectedFY || selectedFY.trim() === '') {
      setMinimumWeightThreshold(null);
      return;
    }

    const fetchMinimumThreshold = async () => {
      try {
        const response = await fetch(`${API_ENDPOINTS.TARGETS_MINIMUM_WEIGHT}?centrecode=${centrecode}&financialyear=${selectedFY}`);
        if (!response.ok) {
          console.warn('Failed to fetch minimum weight threshold');
          setMinimumWeightThreshold(null);
          return;
        }
        const threshold = await response.json();
        // // console.log(`📊 Minimum weight threshold for centre ${centrecode} | FY ${selectedFY}:`, threshold);
        setMinimumWeightThreshold(threshold);
      } catch (err) {
        console.error('Error fetching minimum weight threshold:', err);
        setMinimumWeightThreshold(null);
      }
    };

    fetchMinimumThreshold();
  }, [centrecode, selectedFY]);

  // ===== API CALLS ====="
  
  // Fetch Objectives from API
  const fetchObjectives = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_ENDPOINTS.OBJECTIVES);
      if (!response.ok) throw new Error('Failed to fetch objectives');
      const data = await response.json();
      // // // // console.log('Fetched Objectives:', data);
      setObjectives(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch objectives: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Stages from API
  const fetchStages = async () => {
    try {
      setLoadingStages(true);
      // console.log('📡 Fetching stages from:', API_ENDPOINTS.STAGES);
      
      const response = await fetch(API_ENDPOINTS.STAGES);
      
      // console.log('📡 Stages response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Failed to fetch stages - Status:', response.status, 'Response:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      // console.log('✅ Stages loaded successfully:', data);
      setStages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('❌ Fetch stages error:', err.message || err);
      setStages([]);
    } finally {
      setLoadingStages(false);
    }
  };

  // Helper function to check if current date is within stage date range
  const isStageActive = (fromdate, todate) => {
    try {
      const today = new Date(); // Current date - dynamically updated
      const from = new Date(fromdate);
      const to = todate ? new Date(todate) : null;
      
      // Check if today is on or after fromdate
      if (today < from) return false;
      
      // Check if today is on or before todate (if todate exists)
      if (to && today > to) return false;
      
      return true;
    } catch (err) {
      console.error('Error checking stage active status:', err);
      return false;
    }
  };

  // Fetch Actions from API
  const fetchActions = async (objectCode) => {
    try {
      const response = await fetch(`${API_ENDPOINTS.ACTIONS_BY_OBJECTIVE}/${objectCode}`);
      if (!response.ok) throw new Error('Failed to fetch actions');
      const data = await response.json();
      setActions(prev => ({
        ...prev,
        [objectCode]: data
      }));
    } catch (err) {
      console.error('Failed to fetch actions:', err);
      setActions(prev => ({
        ...prev,
        [objectCode]: []
      }));
    }
  };

  // Generate auto action code: ObjectiveCode + "A" + sequential number with SIX zeros (e.g., 001AA000001, 001AA000002)
  // When multiple entries = Yes, actionCode uses format: ObjectiveCodeA000000 (six zeros)
  const generateActionCode = (objectivecode) => {
    // Get all existing actions for this objective
    const existingActions = actions[objectivecode] || [];
    const objectivePrefix = objectivecode; // e.g., "001A"
    
    // Find highest sequential number
    let maxNum = 0;
    existingActions.forEach(action => {
      // Pattern: 001AA000001, 001AA000002, etc.
      // Extract the 6-digit number at end (SIX zeros format)
      const match = action.actioncode.match(/(\d{6})$/);
      if (match) {
        const num = parseInt(match[1]);
        if (num > maxNum) maxNum = num;
      }
    });
    
    // Generate next code with SIX zeros padding
    const nextNum = (maxNum + 1).toString().padStart(6, '0');
    return `${objectivePrefix}A${nextNum}`; // e.g., 001AA000001 (SIX zeros)
  };

  // Save inline action (user-entered action with auto-generated code)
  const saveInlineAction = async (rowId, objectCode, actionDescription) => {
    if (!actionDescription?.trim()) {
      showAlert('Please enter an action description', 'error', 'Validation Error');
      return;
    }

    try {
      setLoading(true);
      
      // Generate action code
      const generatedCode = generateActionCode(objectCode);
      
      // Prepare payload for auto endpoint
      const payload = {
        objectivecode: objectCode,
        actioncode: generatedCode,
        actiondescription: actionDescription.trim()
      };

      // Save action to backend AUTO endpoint
      const response = await fetch(API_ENDPOINTS.ACTIONS_AUTO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        // Parse error response
        let errorMessage = 'Failed to save action';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, try text
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        
        // Check for duplicate description error
        if (errorMessage.includes('already exists')) {
          showAlert(`${errorMessage} - Please enter a different action description`, 'warning', 'Action Exists');
        } else {
          throw new Error(errorMessage);
        }
        return;
      }
      
      const savedAction = await response.json();
      // // // // console.log('✅ Action saved via AUTO API:', savedAction);

      // Update actions list with the new action from API response
      setActions(prev => ({
        ...prev,
        [objectCode]: [...(prev[objectCode] || []), savedAction]
      }));

      // Update the row with the new action
      setRows(prev => prev.map(row =>
        row.id === rowId
          ? { 
              ...row, 
              actionCode: generatedCode, 
              actionName: actionDescription.trim(),
              successIndicatorCode: '',
              siName: '',
              siDescription: ''
            }
          : row
      ));

      // Fetch success indicators for this new action
      fetchSuccessIndicators(objectCode, generatedCode);

      // Clear inline form
      setInlineActionRows(prev => ({...prev, [rowId]: false}));
      setNewActionForm({ actiondescription: '', actionname: '' });

      // showAlert('Action created successfully!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Save inline Success Indicator for 032X (Creatable Select)
  // For 032X only: Allow users to create new SI on the fly
  // If weightValue, weightType not provided, use defaults: weightValue=0, weightType='Number'
  // Note: Row's weight is independent - user must enter it manually in the weight field
  const saveInlineSI = async (rowId, objectCode, actionCode, siDescription, weightValue = 0, weightType = 'Number') => {
    if (!siDescription?.trim()) {
      showAlert('Please enter a success indicator description', 'error', 'Validation Error');
      return;
    }

    try {
      setLoading(true);
      
      // For 032X: Check if description already exists and generate next SI code
      if (objectCode === '032X') {
        // Validate SI description length (max 255 chars from backend @Column(length=255))
        if (!siDescription || siDescription.trim() === '') {
          showAlert('Please enter a success indicator description', 'error', 'Validation Error');
          return;
        }
        if (siDescription.trim().length > 255) {
          showAlert('Success indicator description cannot exceed 255 characters', 'error', 'Validation Error');
          return;
        }
        
        // Check if description is a duplicate using query parameters (handles special chars like /)
        const checkDuplicateUrl = `${API_ENDPOINTS.SUCCESS_INDICATOR_CHECK_DUPLICATE}?objectivecode=${objectCode}&description=${encodeURIComponent(siDescription.trim())}`;
        const duplicateResponse = await fetch(checkDuplicateUrl);
        if (!duplicateResponse.ok) throw new Error('Failed to check for duplicate');
        const isDuplicate = await duplicateResponse.json();
        
        if (isDuplicate) {
          showAlert(`Success Indicator with description "${siDescription}" already exists for this objective.`, 'warning', 'Duplicate SI');
          return;
        }
        
        // Generate next SI code
        const generateCodeUrl = `${API_ENDPOINTS.SUCCESS_INDICATOR_NEXT_CODE}/${objectCode}`;
        const codeResponse = await fetch(generateCodeUrl);
        if (!codeResponse.ok) throw new Error('Failed to generate SI code');
        const nextSICode = await codeResponse.text();
        
        // Use generated code instead of hardcoded 'S01'
        const siCode = nextSICode || 'S01';
        
        // Get current date for fromdate
        const currentDate = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
        
        // Prepare payload for SI creation with generated code
        const payload = {
          objectivecode: objectCode,
          actioncode: actionCode,  // Pass actioncode (for 032X, this will be '032XAXXXXXX')
          successindicatorcode: siCode,  // Use generated code
          successindicatordescription: siDescription.trim(),
          defaultorfixed: 'All',  // For 032X: Set to 'All'
          fromdate: currentDate,
          unit: weightType,  // Default 'Number' or user-selected type description
          weightperunitofactivity: parseFloat(weightValue) || 0,  // Default 0 or user-entered value
          targetcriteriavalueexcellent: 0,  // Default values - can be set later
          targetcriteriavalueverygood: 0,
          targetcriteriavaluegood: 0,
          targetcriteriavaluefair: 0,
          targetcriteriavaluepoor: 0,
          regstatus: 'R',
          todate: '',
          userid: userid || ''
        };

        // Save SI to backend
        const response = await fetch(API_ENDPOINTS.SUCCESS_INDICATORS_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          // Parse error response
          let errorMessage = 'Failed to save success indicator';
          try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } catch (e) {
            // If response is not JSON, try text
            const errorText = await response.text();
            if (errorText) errorMessage = errorText;
          }
          throw new Error(errorMessage);
        }
        
        const savedSI = await response.json();
        // // console.log('✅ Success Indicator saved:', savedSI);

        // Update success indicators list with the new SI from API response
        setSuccessIndicators(prev => ({
          ...prev,
          [objectCode]: [...(prev[objectCode] || []), savedSI]
        }));

        // Update the row with SI info
        const rowUpdate = { 
          successIndicatorCode: siCode,  // Use the generated code
          siName: siDescription.trim(),
          siDescription: siDescription.trim(),
          selectedWeightType: weightType === 'Number' ? 'D01' : weightType
        };
        
        if (weightValue !== 0) {
          rowUpdate.weightperunitofactivity = parseFloat(weightValue);
        }
        
        setRows(prev => prev.map(row =>
          row.id === rowId
            ? { ...row, ...rowUpdate }
            : row
        ));

        // Clear input value
        setSIInputValues(prev => ({...prev, [rowId]: ''}));
        
        return;  // Exit after 032X-specific handling
      }
      
      // FOR NON-032X: Original logic (hardcoded S01)
      const siCode = 'S01';
      
      // Validate SI description length (max 255 chars from backend @Column(length=255))
      if (siDescription.trim().length > 255) {
        showAlert('Success indicator description cannot exceed 255 characters', 'error', 'Validation Error');
        return;
      }
      
      // Get current date for fromdate
      const currentDate = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
      
      // Prepare payload for SI creation with default values
      const payload = {
        objectivecode: objectCode,
        actioncode: actionCode,  // Pass actioncode (for 032X, this will be '032XAXXXXXX')
        successindicatorcode: siCode,
        successindicatordescription: siDescription.trim(),
        defaultorfixed: 'All',  // For 032X: Set to 'All'
        fromdate: currentDate,
        unit: weightType,  // Default 'Number' or user-selected type description
        weightperunitofactivity: parseFloat(weightValue) || 0,  // Default 0 or user-entered value
        targetcriteriavalueexcellent: 0,  // Default values - can be set later
        targetcriteriavalueverygood: 0,
        targetcriteriavaluegood: 0,
        targetcriteriavaluefair: 0,
        targetcriteriavaluepoor: 0,
        regstatus: 'R',
        todate: '',
        userid: userid || ''
      };

      // Save SI to backend
      const response = await fetch(API_ENDPOINTS.SUCCESS_INDICATORS_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        // Parse error response
        let errorMessage = 'Failed to save success indicator';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          // If response is not JSON, try text
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        
        // Check for duplicate description error
        if (errorMessage.includes('already exists')) {
          showAlert(`${errorMessage} - Please enter a different SI description`, 'warning', 'SI Exists');
        } else {
          throw new Error(errorMessage);
        }
        return;
      }
      
      const savedSI = await response.json();
      // // console.log('✅ Success Indicator saved:', savedSI);

      // Update success indicators list with the new SI from API response
      setSuccessIndicators(prev => ({
        ...prev,
        [objectCode]: [...(prev[objectCode] || []), savedSI]
      }));

      // Update the row with SI info - DON'T update weight if using default value
      // User must enter weight manually in the weight field
      const rowUpdate = { 
        successIndicatorCode: siCode, 
        siName: siDescription.trim(),
        siDescription: siDescription.trim(),
        selectedWeightType: weightType === 'Number' ? 'D01' : weightType  // Default to D01 for Number
      };
      
      // Only update row weight if weightValue is explicitly provided (not default 0)
      // This allows user to enter their own weight value separately
      if (weightValue !== 0) {
        rowUpdate.weightperunitofactivity = parseFloat(weightValue);
      }
      
      setRows(prev => prev.map(row =>
        row.id === rowId
          ? { ...row, ...rowUpdate }
          : row
      ));

      // Clear input value
      setSIInputValues(prev => ({...prev, [rowId]: ''}));

      // // console.log(`✅ SI created - Description: "${siDescription}" | DefaultOrFixed: All | Unit: ${weightType} | Row weight: User will enter manually`);

    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle Save 032X Success Indicator from Modal
  const handleSave032XSI = async () => {
    const { rowId, objectCode, actionCode, description, type, weight } = si032XModalData;
    
    // Validation
    if (!description || description.trim() === '') {
      showAlert('Please enter SI description', 'error', 'Validation Error');
      return;
    }
    
    if (!type || type.trim() === '') {
      showAlert('Please select Type', 'error', 'Validation Error');
      return;
    }
    
    if (!weight || weight === '' || parseFloat(weight) === 0) {
      showAlert('Please enter weight value', 'error', 'Validation Error');
      return;
    }

    try {
      setLoading(true);
      
// Validate description length (max 255 chars from backend @Column(length=255))
      if (!description || description.trim() === '') {
        showAlert('Please enter a success indicator description', 'error', 'Validation Error');
        setLoading(false);
        return;
      }
      if (description.trim().length > 255) {
        showAlert('Success indicator description cannot exceed 255 characters', 'error', 'Validation Error');
        setLoading(false);
        return;
      }
      
      // Check for duplicate description using query parameters (handles special chars like /)
      const checkDuplicateUrl = `${API_ENDPOINTS.SUCCESS_INDICATOR_CHECK_DUPLICATE}?objectivecode=${objectCode}&description=${encodeURIComponent(description.trim())}`;
      const duplicateResponse = await fetch(checkDuplicateUrl);
      if (!duplicateResponse.ok) throw new Error('Failed to check for duplicate');
      const isDuplicate = await duplicateResponse.json();
      
      if (isDuplicate) {
        showAlert(`Success Indicator "${description}" already exists for this objective. Please enter a different description.`, 'warning', 'Duplicate SI');
        setLoading(false);
        return;
      }
      
      // Generate next SI code
      const generateCodeUrl = `${API_ENDPOINTS.SUCCESS_INDICATOR_NEXT_CODE}/${objectCode}`;
      const codeResponse = await fetch(generateCodeUrl);
      if (!codeResponse.ok) throw new Error('Failed to generate SI code');
      const nextSICode = await codeResponse.text();
      
      // // console.log(`📝 [032X SI CREATE] Description: "${description}" | Generated Code: ${nextSICode} | Type: ${type} | Weight: ${weight} | ActionCode: ${actionCode}`);
      
      // Save SI using the existing saveInlineSI function with generated code
      // For 032X: actionCode is set to '032XAXXXXXX'
      await saveInlineSI(rowId, objectCode, actionCode, description, parseFloat(weight), type);
      
      // Close modal
      setShowSI032XModal(false);
      setSI032XModalData({rowId: null, objectCode: null, actionCode: '', description: '', type: '', weight: ''});
      
      // // console.log(`✅ [032X SI CREATE] SI created successfully - fetching updated list...`);
      
      // Fetch success indicators again to get the newly created SI
      await fetchSuccessIndicators(objectCode);
      
      showAlert('Success Indicator created successfully!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Success Indicators from API (directly for each objective - no action code dependency)
  const fetchSuccessIndicators = async (objectCode, actionCode = null) => {
    try {
      const response = await fetch(`${API_ENDPOINTS.SUCCESS_INDICATORS}/${objectCode}`);
      if (!response.ok) throw new Error('Failed to fetch success indicators');
      const data = await response.json();
      // // // // console.log(`✅ Fetched Success Indicators for Objective ${objectCode}:`, data);
      
      // Store by objectCode only (universal for all actions in this objective)
      const key = objectCode;  // Changed from objectCode_actionCode to just objectCode
      setSuccessIndicators(prev => ({
        ...prev,
        [key]: data
      }));
      
      // Also store by objectCode_actionCode format for backward compatibility with existing logic
      if (actionCode) {
        setSuccessIndicators(prev => ({
          ...prev,
          [`${objectCode}_${actionCode}`]: data
        }));
      }
    } catch (err) {
      console.error('Failed to fetch success indicators:', err);
      const key = objectCode;
      setSuccessIndicators(prev => ({
        ...prev,
        [key]: []
      }));
    }
  };

  // Helper function to get SI data (from state if available, or fetch directly if not)
  // Used when loading saved rows to get defaultorfixed values
  const getSIDataHelper = async (objectCode, successIndicatorCode) => {
    try {
      // First check if SI data is already in state
      const siFromState = successIndicators[objectCode]?.find(s => s.successindicatorcode === successIndicatorCode);
      if (siFromState) {
        // // // // console.log(`✅ SI found in state: ${objectCode}/${successIndicatorCode}`);
        return siFromState;
      }
      
      // If not in state, fetch from API directly
      const response = await fetch(`${API_ENDPOINTS.SUCCESS_INDICATORS}/${objectCode}`);
      if (!response.ok) {
        console.warn(`⚠️ Failed to fetch SI data for ${objectCode}`);
        return null;
      }
      
      const data = await response.json();
      const siFromAPI = data?.find(s => s.successindicatorcode === successIndicatorCode);
      if (siFromAPI) {
        // // // // console.log(`✅ SI fetched from API: ${objectCode}/${successIndicatorCode}`);
        // Also update state for future use
        setSuccessIndicators(prev => ({
          ...prev,
          [objectCode]: data
        }));
        return siFromAPI;
      }
      
      // // // // console.log(`⚠️ SI not found: ${objectCode}/${successIndicatorCode}`);
      return null;
    } catch (err) {
      console.error(`Error getting SI data for ${objectCode}/${successIndicatorCode}:`, err);
      return null;
    }
  };

  // Fetch Weight from API
  const fetchWeightAndUpdateRow = async (objectCode) => {
    try {
      const response = await fetch(`${API_ENDPOINTS.OBJECTIVES_WEIGHTS}/${objectCode}`);
      if (!response.ok) throw new Error('Failed to fetch weight');
      const data = await response.json();
      // data format: { objectivecode: "001A", weightType: "DATE", unit: "Date" }
      
      // Store in weights state
      setWeights(prev => ({
        ...prev,
        [objectCode]: data
      }));

      // Update the row's weightInfo with the fetched data
      // Convert weightType from API to type field for consistency
      setRows(prev => prev.map(row => 
        row.objectCode === objectCode 
          ? { 
              ...row, 
              weightInfo: {
                type: data.weightType,  // API sends "weightType", we store as "type"
                unit: data.unit,
                objectivecode: data.objectivecode
              }
            }
          : row
      ));
    } catch (err) {
      console.error('Failed to fetch weight:', err);
      return null;
    }
  };

  // Fetch saved rows for selected centre and financial year
  // This loads any previously saved data for the current centre/FY combination
  // Returns object with { savedRows: [], isNoRecordsForDependentStage: boolean }
  const fetchSavedRowsForCentre = async (centre, fy, currentStage) => {
    //// console.log(`\n🔍 [FETCH] Fetching saved rows for Centre: ${centre} | FY: ${fy}`);
    try {
      if (!centre) {
        // // // // console.log('❌ No centre provided, skipping fetch');
        return { savedRows: [], isNoRecordsForDependentStage: false };
      }
      
      // Check if current stage is dependent (e.g., Achievement, Review stages)
      // These stages require existing records from previous stages
      const isDependentStage = currentStage && (
        currentStage.stagesdescription?.toLowerCase().includes('achievement') ||
        currentStage.stagesdescription?.toLowerCase().includes('review') ||
        currentStage.stagesid?.match(/^STG[2-9]/) // STG2, STG3, etc. are dependent
      );
      
      // // console.log(`🔍 [FETCH] Stage Info: ID=${currentStage?.stagesid || 'None'}, Description="${currentStage?.stagesdescription || 'None'}"`);
      // // console.log(`🔍 [FETCH] Is Dependent Stage: ${isDependentStage}`);
      
      // // // // console.log(`🔍 API Call: GET /api/targets?centrecode=${centre}&financialyear=${fy}`);
      const response = await fetch(`${API_ENDPOINTS.TARGETS}?centrecode=${centre}&financialyear=${fy}`);
      
      if (!response.ok) {
        console.warn(`⚠️ API returned status ${response.status} for centre ${centre}`);
        // For dependent stages with API error, still mark as no records found
        return { savedRows: [], isNoRecordsForDependentStage: isDependentStage };
      }
      
      const data = await response.json();
      // // // // console.log(`📦 API Response:`, data);
      // // // // console.log(`✅ Found ${Array.isArray(data) ? data.length : 0} saved rows for centre ${centre}`);
      
      // Map saved data to rows state
      if (!Array.isArray(data) || data.length === 0) {
        // // // // console.log(`ℹ️ No data returned - empty array or not array`);
        // For dependent stages with no records, mark as no records found
        if (isDependentStage) {
          console.warn(`⚠️ [DEPENDENT STAGE] No records found for ${currentStage.stagesid} - user must complete previous stage first`);
          return { savedRows: [], isNoRecordsForDependentStage: true };
        }
        return { savedRows: [], isNoRecordsForDependentStage: false };
      }

      // First, collect all unique objectives to pre-fetch their SI data
      const uniqueObjectiveCodes = [...new Set(data.map(item => item.objectivecode))];
      // // // // console.log(`🔄 Pre-fetching SI data for ${uniqueObjectiveCodes.length} objectives...`);
      
      // 🔍 DEBUG: Log unitDatatypes state
      // // console.log(`\n🔍 [UNIT DATATYPES STATE] Total types loaded: ${unitDatatypes.length}`);
      if (unitDatatypes.length > 0) {
        // // console.log(`   Types available:`, unitDatatypes.map(ut => `${ut.unitdatatypecode}=${ut.unitdatatypecodedescription}`).join(' | '));
      } else {
        console.warn(`   ⚠️ WARNING: unitDatatypes is EMPTY! This will cause D01 fallback`);
      }
      
      // Pre-fetch SI data for all objectives
      for (const objCode of uniqueObjectiveCodes) {
        if (!successIndicators[objCode]) {
          // // // // console.log(`  📍 Fetching SIs for objective: ${objCode}`);
          await getSIDataHelper(objCode, null); // Fetch will update state
        }
      }
      
      // Now map the saved rows with proper SI data
      const savedRows = data.map((item, idx) => {
        // Get objective metadata to determine if multipleEntries
        const objective = objectives.find(obj => obj.objectivecode === item.objectivecode);
        const isMultipleEntries = objective?.multipleentries === 'Yes';
        
        // DEBUG: Log what we're receiving from API for first few rows
        // if (idx < 3) {
        //    // console.log(`\n🔍 [API RESPONSE] Row${idx+1}:`, {
        //     objectivecode: item.objectivecode,
        //     unitdatatypecode: item.unitdatatypecode,
        //     unit: item.unit,
        //     unitdatatypecodedescription: item.unitdatatypecodedescription,
        //     unit_length: (item.unit || '').length,
        //     unit_trimmed: (item.unit || '').trim()
        //   });
        // }
        
        // ===== MAP SELECTED WEIGHT TYPE FROM UNIT =====
        let selectedWeightType = 'D01'; // Default fallback
        
        // PRIORITY 1: Check if item has unitdatatypecode directly from API
        if (item.unitdatatypecode) {
          selectedWeightType = item.unitdatatypecode;
          // // console.log(`   ✅ Row${idx+1}: PRIORITY 1 - DIRECT CODE from API → ${selectedWeightType}`);
        } else {
          // PRIORITY 2: Check if unit field contains a unitdatatypecode (e.g., "D03")
          const unit = (item.unit || '').trim();
          // // console.log(`   🔍 Row${idx+1}: Checking unit field: "${unit}" (length: ${unit.length})`);
          
          if (unit && unit.length > 0) {
            // Check if unit is already a code (starts with D and followed by digits)
            if (/^D\d+$/.test(unit)) {
              // It's already a code, use it directly
              selectedWeightType = unit;
              // // console.log(`   ✅ Row${idx+1}: PRIORITY 2 - CODE IN UNIT FIELD "${unit}" → ${selectedWeightType}`);
            } else {
              // PRIORITY 3: Try to find exact match with unitDatatypecodedescription (trim both sides)
              // // console.log(`   🔍 Row${idx+1}: PRIORITY 3 - Searching unitDatatypes array (${unitDatatypes.length} available)...`);
              const normalizedUnit = unit.toLowerCase().trim();
              const matchingType = unitDatatypes.find(ut => {
                const utDesc = (ut.unitdatatypecodedescription || '').toLowerCase().trim();
                return utDesc === normalizedUnit;
              });
              
              if (matchingType) {
                selectedWeightType = matchingType.unitdatatypecode;
                // // console.log(`   ✅ Row${idx+1}: PRIORITY 3 - EXACT DESCRIPTION MATCH "${unit}" → ${selectedWeightType}`);
              } else {
                // PRIORITY 4: Try partial match (e.g., "Percentage" vs "Percentage Range")
                // // console.log(`   🔍 Row${idx+1}: No exact match. Trying partial match...`);
                const partialMatch = unitDatatypes.find(ut => {
                  const utDesc = (ut.unitdatatypecodedescription || '').toLowerCase().trim();
                  return utDesc.includes(normalizedUnit) || normalizedUnit.includes(utDesc);
                });
                
                if (partialMatch) {
                  selectedWeightType = partialMatch.unitdatatypecode;
                  // // console.log(`   ✅ Row${idx+1}: PRIORITY 4 - PARTIAL MATCH "${unit}" → ${selectedWeightType}`);
                } else if (unitDatatypes.length > 0) {
                  selectedWeightType = unitDatatypes[0].unitdatatypecode;
                  // // console.log(`   ❌ Row${idx+1}: PRIORITY 5 - NO MATCH "${unit}" → DEFAULT ${selectedWeightType} (${unitDatatypes.length} types available)`);
                  // // console.log(`      Available types: ${unitDatatypes.map(ut => `${ut.unitdatatypecode}=${ut.unitdatatypecodedescription}`).join(', ')}`);
                } else {
                  // // console.log(`   ❌ Row${idx+1}: PRIORITY 5 - NO MATCH & unitDatatypes EMPTY → FALLBACK D01`);
                }
              }
            }
          } else {
            // // console.log(`   ❌ Row${idx+1}: PRIORITY 5 - EMPTY unit field (unitDatatypes has ${unitDatatypes.length} types) → FALLBACK D01`);
          }
        }
        
        // ===== DETERMINE UNITPREFERRED (Fixed vs Default) FOR MULTIPLE ENTRIES =====
        // Only apply Fixed vs Default logic for multipleEntries objectives
        let unitPreferred = 'Default'; // Default fallback
        
        if (isMultipleEntries) {
          // For multipleEntries: Look up SI to get defaultorfixed value from API
          // Try first from state (should be pre-fetched above)
          const siDataArray = successIndicators[item.objectivecode];
          const siData = siDataArray?.find(s => s.successindicatorcode === item.successindicatorcode);
          
          if (siData && siData.defaultorfixed) {
            // Normalize: "fixed" or "Fixed" → "Fixed", "default" or "Default" → "Default"
            unitPreferred = siData.defaultorfixed.toLowerCase() === 'fixed' ? 'Fixed' : 'Default';
            // // // // console.log(`✅ SI Data Found: ${item.successindicatorcode} → defaultorfixed: ${unitPreferred}`);
          } else {
            // SI data not found or defaultorfixed missing - use Default as fallback
            unitPreferred = 'Default';
            // // // // console.log(`⚠️ SI Data not found for ${item.objectivecode}/${item.successindicatorcode}, using Default fallback`);
          }
        }
        
        const mappedRow = {
          id: `saved_${item.objectivecode}_${item.actioncode}_${item.successindicatorcode}`,
          objectCode: item.objectivecode,
          objectDescription: item.objectivedescription || '',
          mandatory: objective?.mandatory || '',
          multipleEntries: isMultipleEntries,
          predefinedParameters: objective?.predefinedparameters === 'Yes' || false,
          predefinedReferenceValues: objective?.predefinedreferencevalues === 'Yes' || false,
          changeInTargetCriteria: objective?.changeintargetcriteria === 'Yes' || false,
          predefinedActions: objective?.predefinedactions === 'Yes' || false,
          weightPeriod: objective?.weightperinitofactivity || '',
          unit: item.unit || '',
          // unitPreferred set based on multipleEntries and SI's defaultorfixed value (only for multipleEntries)
          unitPreferred: unitPreferred,
          actionCode: item.actioncode,
          actionName: item.actiondescription || '',
          successIndicatorCode: item.successindicatorcode,
          siName: item.successindicatordescription || '',
          siDescription: item.successindicatordescription || '',
          weightInfo: null,
          selectedWeightType: selectedWeightType,  // Use unitdatatypecode from backend
          weightValue: item.weightperunitofactivity ? { value: item.weightperunitofactivity, unit: '' } : null,
          // Ensure dates are in YYYY-MM-DD format (HTML date input format)
          targetValue: item.targetsetvalue && item.targetsetvalue.length > 0 ? 
            (item.targetsetvalue.includes('-') && item.targetsetvalue.length === 10 ? item.targetsetvalue : item.targetsetvalue) : '',
          excellent: item.targetcriteriavalueexcellent && item.targetcriteriavalueexcellent.length > 0 ? 
            (item.targetcriteriavalueexcellent.includes('-') && item.targetcriteriavalueexcellent.length === 10 ? item.targetcriteriavalueexcellent : item.targetcriteriavalueexcellent) : '',
          veryGood: item.targetcriteriavalueverygood && item.targetcriteriavalueverygood.length > 0 ? 
            (item.targetcriteriavalueverygood.includes('-') && item.targetcriteriavalueverygood.length === 10 ? item.targetcriteriavalueverygood : item.targetcriteriavalueverygood) : '',
          good: item.targetcriteriavaluegood && item.targetcriteriavaluegood.length > 0 ? 
            (item.targetcriteriavaluegood.includes('-') && item.targetcriteriavaluegood.length === 10 ? item.targetcriteriavaluegood : item.targetcriteriavaluegood) : '',
          fair: item.targetcriteriavaluefair && item.targetcriteriavaluefair.length > 0 ? 
            (item.targetcriteriavaluefair.includes('-') && item.targetcriteriavaluefair.length === 10 ? item.targetcriteriavaluefair : item.targetcriteriavaluefair) : '',
          poor: item.targetcriteriavaluepoor && item.targetcriteriavaluepoor.length > 0 ? 
            (item.targetcriteriavaluepoor.includes('-') && item.targetcriteriavaluepoor.length === 10 ? item.targetcriteriavaluepoor : item.targetcriteriavaluepoor) : '',
          isEditing: false,
          isSaved: true,
          hasChanges: false,
          originalValues: null,
          weightperunitofactivity: item.weightperunitofactivity || 0,
          statuscode: item.statuscode || 'T01',  // T01 = target setting, T02 = submitted
          approvalStatus: 'PENDING',  // Default approval status
          remarksofcentres: item.remarksofcentres || '',  // Map remarks from API response
          approvedBy: null,
          approvedAt: null
        };
        
        // DEBUG: Log mapped row data for verification
        if (item.objectivecode === '008A' || idx < 2) {
          // // console.log(`\n📦 [API RESPONSE MAPPED] Row${idx+1}:`);
          // // console.log(`   ObjectCode: ${mappedRow.objectCode}`);
          // // console.log(`   Target: "${mappedRow.targetValue}"`);
          // // console.log(`   Excellent: "${mappedRow.excellent}"`);
          // // console.log(`   Very Good: "${mappedRow.veryGood || '(empty)'}"`);
          // // console.log(`   Good: "${mappedRow.good || '(empty)'}"`);
          // // console.log(`   Fair: "${mappedRow.fair || '(empty)'}"`);
          // // console.log(`   Poor: "${mappedRow.poor || '(empty)'}"`);
          // // console.log(`   Weight: ${mappedRow.weightperunitofactivity || 0}`);
          // // console.log(`   Raw API values: target="${item.targetsetvalue}" | excellent="${item.targetcriteriavalueexcellent}" | weight=${item.weightperunitofactivity}`);
        }
        
        if (mappedRow.selectedWeightType !== 'D01') {
          // // console.log(`   📝 Row${idx+1}: ${mappedRow.objectCode} → Type=${mappedRow.selectedWeightType}`);
        }
        return mappedRow;
      });
      
      // Auto-expand objectives that have saved rows
      const objectsWithSavedRows = new Set(savedRows.map(r => r.objectCode));
      // // console.log(`✅ [REFRESH] Mapping complete. Summary:`);
      // // console.log(`   Total rows: ${savedRows.length}`);
      // // console.log(`   Objectives with data: ${Array.from(objectsWithSavedRows).join(', ')}`);
      // // console.log(`   Type distribution:`);
      savedRows.forEach((r, idx) => {
        const dbTypeDesc = unitDatatypes.find(ut => ut.unitdatatypecode === r.selectedWeightType)?.unitdatatypecodedescription || 'UNKNOWN';
        // // console.log(`     Row${idx+1}: ${r.objectCode}=${r.selectedWeightType} (${dbTypeDesc})`);
      });
      setExpandedObjectives(prev => {
        const updated = { ...prev };
        objectsWithSavedRows.forEach(objCode => {
          updated[objCode] = true;  // Expand objective
        });
        return updated;
      });
      
      // Sort by objectCode, actionCode, successIndicatorCode before returning
      const sortedSavedRows = getSortedRows(savedRows);
      
      return { savedRows: sortedSavedRows, isNoRecordsForDependentStage: false };
    } catch (err) {
      console.error(`❌ Error fetching saved rows for centre ${centre}:`, err);
      console.error(`   unitDatatypes state at error: ${unitDatatypes.length} types`);
      return { savedRows: [], isNoRecordsForDependentStage: false };
    }
  };

  // Fetch existing saved target data for single-entry objectives
  // Uses Success Indicator API which provides default values
  const fetchExistingTargetData = async (objectCode) => {
    try {
      // Call Success Indicator API to get default values for single-entry objectives
      const response = await fetch(`${API_ENDPOINTS.SUCCESS_INDICATORS}/${objectCode}`);
      if (!response.ok) {
        // // // // console.log(`No success indicators found for ${objectCode}`);
        return [];
      }
      const data = await response.json();
      
      if (!Array.isArray(data) || data.length === 0) {
        // // // // console.log(`No data returned for ${objectCode}`);
        return [];
      }
      
      // // // // console.log(`✅ Loaded ${data.length} rows for ${objectCode}`);
      
      // Total weight will be calculated from saved row values
      // Each row's weight contribution is tracked separately based on saved data
      
      // Map success indicator data to rows
      // New API structure: actioncode, actiondescription, successindicatorcode, successindicatordescription are all direct properties
      const existingRows = data.map((item, idx) => {
        // Get objective metadata including description for mandatory fields
        const objective = objectives.find(obj => obj.objectivecode === objectCode);
        
        // Normalize defaultorfixed value: "fixed" or "Fixed" → "Fixed", "default" or "Default" → "Default"
        const normalizedWeightPref = item.defaultorfixed ? 
          (item.defaultorfixed.toLowerCase() === 'fixed' ? 'Fixed' : 'Default') : 'Default';
        
        // Check if this is objective 011A - if so, pre-fill default performance values
        const isObjective011A = objectCode === '011A';
        
        return {
          id: `obj_${objectCode}_saved_${idx}`,
          objectCode: objectCode,
          objectDescription: objective?.objectivedescription || '',
          mandatory: objective?.mandatory || '',
          multipleEntries: false,
          predefinedParameters: false,
          predefinedReferenceValues: false,
          changeInTargetCriteria: false,
          predefinedActions: false,
          weightPeriod: '',
          unit: item.unit || '',
          unitPreferred: normalizedWeightPref,  // Normalized defaultorfixed value (Fixed or Default)
          // Map from success indicator response (flat structure)
          actionCode: item.actioncode || '',
          actionName: item.actiondescription || '',  // Action description directly from API
          successIndicatorCode: item.successindicatorcode || '',
          siName: item.successindicatordescription || '',  // SI description from API
          siDescription: item.successindicatordescription || '',
          weightInfo: null,
          selectedWeightType: (() => {
            // PRIORITY 1: Check if item has unitdatatypecode directly from API
            if (item.unitdatatypecode) {
              return item.unitdatatypecode;
            }
            
            // PRIORITY 2: Check if unit field contains a unitdatatypecode (e.g., "D03")
            const unit = item.unit || '';
            if (unit && /^D\d+$/.test(unit)) {
              // It's already a code, use it directly
              return unit;
            }
            
            // PRIORITY 3: Try to match against unitDatatypecodedescription
            if (unit) {
              const normalizedUnit = unit.toLowerCase().trim();
              const matchingType = unitDatatypes.find(ut => {
                const utDesc = (ut.unitdatatypecodedescription || '').toLowerCase().trim();
                return utDesc === normalizedUnit;
              });
              if (matchingType) {
                return matchingType.unitdatatypecode;
              }
              
              // PRIORITY 4: Try dbdatatype matching (old logic fallback)
              if (normalizedUnit.includes('percentage')) {
                const percentType = unitDatatypes.find(ut => ut.dbdatatype?.toUpperCase() === 'PERCENTAGE');
                if (percentType) return percentType.unitdatatypecode;
              } else if (normalizedUnit.includes('date')) {
                const dateType = unitDatatypes.find(ut => ut.dbdatatype?.toUpperCase() === 'DATE');
                if (dateType) return dateType.unitdatatypecode;
              } else if (normalizedUnit.includes('number') || normalizedUnit.includes('decimal')) {
                const numberType = unitDatatypes.find(ut => ut.dbdatatype?.toUpperCase() === 'NUMBER' || ut.dbdatatype?.toUpperCase() === 'DECIMAL');
                if (numberType) return numberType.unitdatatypecode;
              }
            }
            
            // PRIORITY 5: Fallback to first unitDatatype or default
            return unitDatatypes[0]?.unitdatatypecode || 'D01';
          })(),
          weightValue: item.weightperunitofactivity ? { value: item.weightperunitofactivity, unit: '' } : null,
          // Performance level target criteria
          // For 011A: Pre-fill with default values (read-only)
          // For others: Empty (user must manually enter)
          excellent: isObjective011A ? '91' : '',
          veryGood: isObjective011A ? '81' : '',
          good: isObjective011A ? '71' : '',
          fair: isObjective011A ? '61' : '',
          poor: isObjective011A ? '51' : '',
          isEditing: true,   // Keep in edit mode so user can save
          isSaved: false,    // Template rows - not yet saved to backend
          hasChanges: false,
          originalValues: null,
          statuscode: undefined,  // Template rows have NO statuscode until saved
          defaultsApplied: isObjective011A,  // Flag to indicate defaults were applied
          weightperunitofactivity: item.weightperunitofactivity || 0  // Store weight value for total calculation
        };
      });
      
      // Replace placeholder row with actual saved rows
      setRows(prev => {
        const filtered = prev.filter(r => r.objectCode !== objectCode || r.isSaved);
        return [...filtered, ...existingRows];
      });
      
      // Auto-expand this objective to show its loaded rows
      setExpandedObjectives(prev => ({...prev, [objectCode]: true}));
      
      return existingRows;
    } catch (err) {
      console.error(`Failed to fetch existing data for ${objectCode}:`, err);
      return [];
    }
  };

  // Fetch Weight Value from API
  const fetchWeightValue = async (objectCode, successIndicatorCode) => {
    try {
      const response = await fetch(`${API_ENDPOINTS.SUCCESS_INDICATOR_WEIGHT}/${objectCode}/${successIndicatorCode}`);
      if (!response.ok) throw new Error('Failed to fetch weight value');
      const data = await response.json();
      // // // // console.log(`Fetched Weight Value for ${objectCode} + ${successIndicatorCode}:`, data);
      // data format can be: just a number (0.75) or object { value: "5.5", unit: "kg" }
      // Return in normalized format: { value: number, unit: '' }
      if (typeof data === 'number') {
        return { value: data, unit: '' };
      } else if (data && typeof data === 'object') {
        return data;
      }
      return null;
    } catch (err) {
      console.error('Failed to fetch weight value:', err);
      return null;
    }
  };

  // Save Row to Backend
  const saveRowToBackend = async (row) => {
    try {
      // Use selected financial year string as-is (format: 2026-2027)
      const fyYear = selectedFY;

      // Find centre short name from loaded centres
      const selectedCentreObj = centres.find(c => c.centrecode === centrecode) || null;

      // Find unit datatype description
      const unitType = unitDatatypes.find(ut => ut.unitdatatypecode === (row.selectedWeightType || 'D01'));
      const unitDescription = unitType?.unitdatatypecodedescription || '';

      // Build the complete payload matching the database table structure
      // Use empty strings instead of null to avoid backend issues with null values
      const payload = {
        financialyear: fyYear,
        centrecode: centrecode,
        centreshortname: selectedCentreObj ? selectedCentreObj.centreshortname : '',
        objectivecode: row.objectCode,
        objectivedescription: row.objectDescription || '',
        actioncode: row.actionCode,
        actiondescription: row.actionName || '',
        successindicatorcode: row.successIndicatorCode,
        successindicatordescription: row.siName || '',
        unit: unitDescription,
        targetsetvalue: row.targetValue || '', // Use Target value instead of excellent
        weightperunitofactivity: row.weightperunitofactivity || row.weightValue?.value || 0,
        targetcriteriavalueexcellent: row.excellent || '',
        // Use empty strings for optional fields instead of null - backend doesn't accept null
        targetcriteriavalueverygood: (row.veryGood && String(row.veryGood).trim() !== '') ? row.veryGood : '',
        targetcriteriavaluegood: (row.good && String(row.good).trim() !== '') ? row.good : '',
        targetcriteriavaluefair: (row.fair && String(row.fair).trim() !== '') ? row.fair : '',
        targetcriteriavaluepoor: (row.poor && String(row.poor).trim() !== '') ? row.poor : '',
        achievementstatuscode: '',
        achievementstatusdescription: '',
        validforpercentage: row.selectedWeightType === 'PERCENTAGE' ? 'Yes' : 'No',
        targetvalueachieved: '',
        achievementweightperunitofactivity: 0,
        actualachievementpercentage: '',
        statuscode: 'T01',
        statusdescription: 'Target Setting',
        remarksofcentres: '',
        remarksofhqorapexcommittee: '',
        centrelevelapproveduserid: '',
        departmentlevelapproveduserid: '',
        userid: userid || '',
        regstatus: 'A', // Active
        regtime: new Date().toISOString()
      };
      console.log("Payload-------",payload);
      // DEBUG: Log payload for 008A
      if (row.objectCode === '008A') {
        // // console.log(`\n💾 [SENDING TO BACKEND] 008A Payload:`);
        // // console.log(`   Target: "${payload.targetsetvalue}"`);
        // // console.log(`   Excellent: "${payload.targetcriteriavalueexcellent}"`);
        // // console.log(`   Very Good: "${payload.targetcriteriavalueverygood || null}"`);
        // // console.log(`   Good: "${payload.targetcriteriavaluegood || null}"`);
        // // console.log(`   Fair: "${payload.targetcriteriavaluefair || null}"`);
        // // console.log(`   Poor: "${payload.targetcriteriavaluepoor || null}"`);
        // // console.log(`   Weight: ${payload.weightperunitofactivity}`);
      }

       // // console.log('📝 Row payload to save:', payload);
      // // // // console.log('Saved cond:',row.isSaved);
      
      // Determine if this is an UPDATE or CREATE
      const isUpdate = row.isSaved && (row.hasChanges || row.isEditing);
      let response;
      
      if (isUpdate) {
        // UPDATE: Use PATCH with path variables for ID (WHERE clause)
        // Path variables from saved row data (original values)
        const originalValues = row.originalValues || row;
        const updateUrl = `${API_ENDPOINTS.TARGETS_UPDATE_BY_ID}/${fyYear}/${centrecode}/${originalValues.objectCode}/${originalValues.actionCode}/${originalValues.successIndicatorCode}`;
        
        // Body contains ONLY the new values (SET clause)
        response = await fetch(updateUrl, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // CREATE: Use POST with full payload
        response = await fetch(API_ENDPOINTS.TARGETS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      
      if (!response.ok) {
        let errorMessage = isUpdate ? 'Failed to update row' : 'Failed to save row';
        let isPrimaryKeyError = false;
        let isDuplicateError = false;
        let isWeightValidationError = false;
        let minimumRequired = null;
        let actualValue = null;
        
        try {
          const errorData = await response.json();
          let rawMessage = errorData.message || errorData.error || errorMessage;
          
          // Check for weight validation error (HTTP 400 with specific error type)
          if (response.status === 400 && errorData.error === 'Weight Validation Failed') {
            isWeightValidationError = true;
            minimumRequired = errorData.minimumRequired;
            actualValue = errorData.actualValue;
            errorMessage = rawMessage;
          }
          // Check for duplicate target error (HTTP 409 from DuplicateTargetException)
          else if (response.status === 409 && errorData.error === 'Duplicate Target') {
            isDuplicateError = true;
            isPrimaryKeyError = true;
            errorMessage = rawMessage;
          }
          // Check for primary key constraint violation or duplicate entry (generic check)
          else if (response.status === 409 || response.status === 400) {
            const lowerMessage = rawMessage.toLowerCase();
            if (lowerMessage.includes('duplicate') || 
                lowerMessage.includes('primary key') || 
                lowerMessage.includes('unique') || 
                lowerMessage.includes('already exists') ||
                lowerMessage.includes('constraint')) {
              isPrimaryKeyError = true;
              isDuplicateError = true;
              errorMessage = 'Data Already Exists! This entry for the selected Financial Year, Centre, Objective, Action, and Success Indicator already exists in the system.';
            } else {
              errorMessage = rawMessage;
            }
          } else {
            errorMessage = rawMessage;
          }
        } catch (e) {
          const errorText = await response.text();
          if (errorText) {
            const lowerText = errorText.toLowerCase();
            if (lowerText.includes('duplicate') || 
                lowerText.includes('primary key') || 
                lowerText.includes('unique') || 
                lowerText.includes('already exists')) {
              isPrimaryKeyError = true;
              isDuplicateError = true;
              errorMessage = 'Data Already Exists! This entry for the selected Financial Year, Centre, Objective, Action, and Success Indicator already exists in the system.';
            } else {
              errorMessage = errorText || errorMessage;
            }
          }
        }
        
        // Return error with flags for duplicate and weight validation detection
        const error = new Error(errorMessage);
        error.isDuplicateError = isDuplicateError;
        error.isPrimaryKeyError = isPrimaryKeyError;
        error.isWeightValidationError = isWeightValidationError;
        error.minimumRequired = minimumRequired;
        error.actualValue = actualValue;
        throw error;
      }
      
      const result = await response.json();
      // // // // console.log(isUpdate ? '✅ Row updated successfully:' : '✅ Row saved successfully:', result);
      return isUpdate ? "Row updated successfully" : "Row saved successfully";
    } catch (err) {
      // Re-throw with preserved error flags
      const error = new Error(err.message || 'Error saving row');
      error.isDuplicateError = err.isDuplicateError || false;
      error.isPrimaryKeyError = err.isPrimaryKeyError || false;
      error.isWeightValidationError = err.isWeightValidationError || false;
      error.minimumRequired = err.minimumRequired || null;
      error.actualValue = err.actualValue || null;
      throw error;
    }
  };

  // ===== ROW MANAGEMENT FUNCTIONS =====

  // Handle action selection - fetch success indicators
  const handleActionChange = (rowId, objectCode, actionCode) => {
    const action = actions[objectCode]?.find(a => a.actioncode === actionCode);
    
    setRows(rows.map(row =>
      row.id === rowId
        ? { 
            ...row, 
            actionCode, 
            actionName: action?.actiondescription || '', 
            successIndicatorCode: '',
            siName: '',
            siDescription: ''
          }
        : row
    ));
    
    // Fetch success indicators for this objective + action combo
    fetchSuccessIndicators(objectCode, actionCode);
  };

  // Handle success indicator selection
  const handleSIChange = (rowId, objectCode, actionCode, siCode) => {
    // Look up SI using just objectCode (SI data is now fetched independently of action code)
    const si = successIndicators[objectCode]?.find(s => s.successindicatorcode === siCode);
    
    // Check if this objective allows multiple entries
    const objective = objectives.find(obj => obj.objectivecode === objectCode);
    const isMultipleEntries = objective?.multipleentries === 'Yes';
    
    // Extract defaultorfixed from SI and normalize (Fixed or Default)
    const siDefaultOrFixed = si?.defaultorfixed ? 
      (si.defaultorfixed.toLowerCase() === 'fixed' ? 'Fixed' : 'Default') : 'Default';
    
    // Map SI's unit field to unitDatatype code
    // SI provides unit as: "Number", "Percentage", "Date" (from our modal saves)
    let selectedWeightType = 'D01'; // Default fallback
    if (si?.unit) {
      const unitType = si.unit.toLowerCase().trim();
      
      // PRIORITY 1: Try to find exact match with unitDatatypecodedescription
      const exactMatch = unitDatatypes.find(ut => 
        ut.unitdatatypecodedescription?.toLowerCase().trim() === unitType
      );
      if (exactMatch) {
        selectedWeightType = exactMatch.unitdatatypecode;
      } else {
        // PRIORITY 2: Try partial matches or fallback logic
        if (unitType.includes('percentage')) {
          const percentType = unitDatatypes.find(ut => ut.dbdatatype?.toUpperCase() === 'PERCENTAGE');
          selectedWeightType = percentType ? percentType.unitdatatypecode : 'D02';
        } else if (unitType.includes('date')) {
          const dateType = unitDatatypes.find(ut => ut.dbdatatype?.toUpperCase() === 'DATE');
          selectedWeightType = dateType ? dateType.unitdatatypecode : 'D03';
        } else if (unitType.includes('number') || unitType.includes('decimal')) {
          const numberType = unitDatatypes.find(ut => ut.dbdatatype?.toUpperCase() === 'NUMBER' || ut.dbdatatype?.toUpperCase() === 'DECIMAL');
          selectedWeightType = numberType ? numberType.unitdatatypecode : 'D01';
        } else {
          // Fallback: find first matching unitDatatype
          const matchingType = unitDatatypes.find(ut => 
            ut.unitdatatypecodedescription?.toLowerCase().includes(unitType) || unitType.includes(ut.unitdatatypecodedescription?.toLowerCase() || '')
          );
          selectedWeightType = matchingType ? matchingType.unitdatatypecode : (unitDatatypes[0]?.unitdatatypecode || 'D01');
        }
      }
      
      // // console.log(`🔄 [SI SELECT] ObjectCode: ${objectCode} | SI: ${si.successindicatordescription} | Unit: "${si.unit}" → Type: ${selectedWeightType}`);
    }
    
    setRows(rows.map(row =>
      row.id === rowId
        ? { 
            ...row, 
            successIndicatorCode: siCode,  // Store CODE
            siName: si?.successindicatordescription || '',  // Display DESCRIPTION
            siDescription: si?.successindicatordescription || '',
            unitPreferred: siDefaultOrFixed,  // Set based on SI's defaultorfixed (Fixed or Default)
            selectedWeightType: selectedWeightType,  // Set Type based on SI's unit field
            unit: si?.unit || '',  // Store unit for reference
            // DO NOT auto-fill optional fields (veryGood, good, fair, poor)
            // User must manually enter these values
            // Excellent is MANDATORY but should be entered by user
            weightValue: null  // Reset weight value, will be fetched
          }
        : row
    ));

    // Clear tooltip error when user selects success indicator
    if (tooltipError?.rowId === rowId && tooltipError?.field === 'successIndicatorCode') {
      setTooltipError(null);
    }

    // Fetch weight info for this objective + SI combo
    fetchWeightAndUpdateRow(objectCode);
    
    // Fetch weight value for this specific SI and IMMEDIATELY update total weights
    fetchWeightValue(objectCode, siCode).then(weightData => {
      if (weightData) {
       // // console.log(`\n⚖️ [SI FETCH] ObjectCode: ${objectCode} | SICode: ${siCode} | Weight: ${weightData.value || 0}`);
        setRows(prev => {
          const updatedRows = prev.map(row =>
            row.id === rowId ? { ...row, weightValue: weightData, weightperunitofactivity: weightData.value || 0 } : row
          );
          
          // IMMEDIATELY recalculate total weights for this objective
          // IMPORTANT: Only include rows with valid target values (> 0 for all types including D01)
          const relevantRows = updatedRows.filter(r => {
            if (r.objectCode !== objectCode || !r.isSaved) return false;
            
            // Convert to number for comparison - works for both date strings and numeric values
            const numValue = typeof r.targetValue === 'number' 
              ? r.targetValue 
              : parseFloat(r.targetValue || '0');
            
            // Exclude rows where target value is 0 or empty - applies to ALL types
            if (r.selectedWeightType === 'D01') {
              const dateVal = String(r.targetValue || '').trim();
              const isZeroValue = dateVal === '0' || numValue === 0;
              const isIncluded = dateVal.length > 0 && !isZeroValue && !isNaN(numValue) && numValue > 0;
             // // console.log(`   [SI FETCH] Row ${r.id}: Type D01, TargetVal="${r.targetValue}", NumVal=${numValue}, IsZero=${isZeroValue}, Include=${isIncluded}`);
              return isIncluded;
            }
            
            const isIncluded = numValue > 0 && !isNaN(numValue);
            // console.log(`   [SI FETCH] Row ${r.id}: TargetVal=${r.targetValue}, NumVal=${numValue}, Include=${isIncluded}`);
            return isIncluded;
          });
          
          const totalWeight = relevantRows.reduce((sum, r) => {
            let weight = 0;
            if (r.weightperunitofactivity && typeof r.weightperunitofactivity === 'number') {
              weight = r.weightperunitofactivity;
            }
         //   // console.log(`     Adding: ${weight} | Sum: ${sum + weight}`);
            return sum + weight;
          }, 0);
          
        //  // console.log(`   ✅ New Total Weight for ${objectCode}: ${totalWeight.toFixed(2)}\n`);
          
          // Update total weights for this objective
          setTotalWeights(prev => ({
            ...prev,
            [objectCode]: totalWeight.toFixed(2)
          }));
          
          return updatedRows;
        });
      }
    });
  };

  // Handle weight type selection
  const handleWeightTypeChange = (rowId, weightType) => {
    const row = rows.find(r => r.id === rowId);
    const typeDesc = unitDatatypes.find(t => t.unitdatatypecode === weightType)?.unitdatatypecodedescription;
    // // console.log(`⚖️ [TYPE CHANGE] RowID: ${rowId} | ObjectCode: ${row?.objectCode} | Type: ${weightType} (${typeDesc})`);
    
    setRows(rows.map(row =>
      row.id === rowId
        ? { ...row, selectedWeightType: weightType }
        : row
    ));
  };

  // Handle weight entry for 032X objective - just update weight value, no auto-save
  // 032X now behaves same as all other entries (user saves explicitly via Save button)
  const handleWeightEntry032X = (rowId, weightValue) => {
    // // console.log(`⚙️ [WEIGHT ENTRY 032X] RowID: ${rowId} | Weight: ${weightValue}`);
    setRows(rows.map(row => {
      if (row.id === rowId) {
        return { ...row, weightperunitofactivity: weightValue, hasChanges: row.isSaved ? true : false };
      }
      return row;
    }));
  };

  // Handle value changes in Excellent/Very Good/Good/Fair/Poor columns
  const handleFieldChange = (rowId, field, value) => {
    setRows(rows.map(row => {
      if (row.id === rowId) {
        // If row was saved, mark it as having changes when any field is modified
        const hasChanges = row.isSaved ? true : false;
        return { ...row, [field]: value, hasChanges };
      }
      return row;
    }));
    
    // Clear tooltip error when user starts editing this field
    if (tooltipError?.rowId === rowId && tooltipError?.field === field) {
      setTooltipError(null);
    }
  };

  // Save row to backend and freeze it
  const saveRow = async (row) => {
    // Show confirmation before saving
    
 // ✅ NEW VALIDATION: For 032X - Weight is MANDATORY
  if (row.objectCode === '032X') {
    if (!row.weightperunitofactivity || row.weightperunitofactivity === 0 || row.weightperunitofactivity === '') {
      // showAlert('⚖️ Weight is MANDATORY for 032X entries\n\nPlease enter a weight value before saving.', 'warning', 'Weight Required');
      setTooltipError({
        rowId: row.id,
        field: 'weightValue',
        message: '⚖️ Weight is MANDATORY for 032X'
      });
      return;
    }
  }
    // Check if row status is T02 or T04 (locked statuses)
    const status = row.statuscode || 'T01';
    if (status === 'T02' || status === 'T04') {
      showAlert(`Row is locked (${getRowStatusInfo(status).description}). Cannot edit.`, 'warning', 'Row Locked');
      return;
    }
    
    // Validate centre is selected
    if (!centrecode || centrecode.trim() === '') {
      showAlert('Please select a centre before saving', 'warning', 'Centre Required');
      setTooltipError({
        rowId: row.id,
        field: 'centrecode',
        message: '⚠️ Please select a centre before saving'
      });
      return;
    }
    
    // Validate mandatory fields
    if (!row.objectCode || !row.actionCode || !row.successIndicatorCode) {
      let missingField = 'objectCode';
      let errorMsg = 'Please select Objective';
      
      if (row.objectCode && !row.actionCode) {
        missingField = 'actionCode';
        errorMsg = 'Please select Action Code';
      } else if (row.objectCode && row.actionCode && !row.successIndicatorCode) {
        missingField = 'successIndicatorCode';
        errorMsg = 'Please select Success Indicator';
      } else if (!row.objectCode && !row.actionCode && !row.successIndicatorCode) {
        errorMsg = 'Please select all master data (Objective, Action, Success Indicator)';
      }
      
      setTooltipError({
        rowId: row.id,
        field: missingField,
        message: errorMsg
      });
      return;
    }

    // Get metadata from objectives array
    const objective = objectives.find(o => o.objectivecode === row.objectCode);
    if (!objective) {
      setTooltipError({
        rowId: row.id,
        field: 'objectCode',
        message: 'Objective not found'
      });
      return;
    }
    
    // Performance levels are OPTIONAL - only validate if 2 or more are entered
    const validationResult = validatePerformanceLevels(row);
    if (!validationResult.isValid) {
      // Set tooltip error to show below the problematic column
      setTooltipError({
        rowId: row.id,
        field: validationResult.field,
        message: validationResult.message
      });
      return;
    }

    // DEBUG: Log what we're about to save
    // // console.log(`\n📝 [SAVE DEBUG] Saving row for ${row.objectCode}`);
    // // console.log(`   Fields being saved:`);
    // // console.log(`   - Target: "${row.targetValue}"`);
    // // console.log(`   - Excellent: "${row.excellent}"`);
    // // console.log(`   - Very Good: "${row.veryGood || '(empty)'}"`);
    // // console.log(`   - Good: "${row.good || '(empty)'}"`);
    // // console.log(`   - Fair: "${row.fair || '(empty)'}"`);
    // // console.log(`   - Poor: "${row.poor || '(empty)'}"`);
    // // console.log(`   - Weight: ${row.weightperunitofactivity || row.weightValue?.value || 0}`);
    // // console.log(`   - Type: ${row.selectedWeightType}`);

    try {
      setLoading(true);
      await saveRowToBackend(row);
      
      // Immediately freeze the row after successful save (isEditing: false)
      const updatedRows = rows.map(r =>
        r.id === row.id ? { ...r, isEditing: false, isSaved: true, hasChanges: false, statuscode: 'T01' } : r
      );
      
      // IMMEDIATELY recalculate and refresh total weights BEFORE setRows
      // Pass updatedRows parameter so it uses NEW rows, not stale rows from closure
      const updatedTotalWeights = {};
      objectives.forEach(obj => {
        // CRITICAL: Pass updatedRows as parameter to avoid closure stale state issue
        // calculateTotalWeightForObjective will use rowsParam instead of rows from closure
        const totalWeight = calculateTotalWeightForObjective(obj.objectivecode, updatedRows);
        updatedTotalWeights[obj.objectivecode] = totalWeight;
      });
      
      // Now update BOTH rows and weights together
      // Weights already calculated with correct updatedRows, so no more stale state
      setRows(updatedRows);
      setTotalWeights(updatedTotalWeights);
      
      // Auto-expand the objective to show the saved row values
      setExpandedObjectives(prev => ({
        ...prev,
        [row.objectCode]: true
      }));
      
      // Clear any validation errors after successful save
      setTooltipError(null);
      
      // 🔄 RELOAD SAVED ROWS FROM DATABASE TO GET LATEST VALUES
      // This ensures that after saving, the page shows the database values without refresh
      // and dynamic updates are reflected immediately
      // // console.log(`🔄 Reloading saved rows from database after save for centre: ${centrecode}, FY: ${selectedFY}`);
      
      // Get current stage for the refresh call
      let currentStageForRefresh = null;
      if (operation && operation.startsWith('STAGE_')) {
        const stageIndex = parseInt(operation.replace('STAGE_', ''));
        currentStageForRefresh = stages[stageIndex] || null;
      }
      
      const result = await fetchSavedRowsForCentre(centrecode, selectedFY, currentStageForRefresh);
      const freshSavedRows = result.savedRows;
      
      // DEBUG: Check what was reloaded for the objective we just saved
      const justSavedObj = freshSavedRows.filter(r => r.objectCode === row.objectCode);
      if (justSavedObj.length > 0) {
        // // console.log(`\n✅ [POST-SAVE RELOAD] Reloaded ${justSavedObj.length} rows for ${row.objectCode}`);
        justSavedObj.forEach((r, i) => {
          // // console.log(`   Row${i+1}:`);
          // // console.log(`   - Target: "${r.targetValue}"`);
          // // console.log(`   - Excellent: "${r.excellent}"`);
          // // console.log(`   - Very Good: "${r.veryGood || '(empty)'}"`);
          // // console.log(`   - Weight: ${r.weightperunitofactivity || 0}`);
        });
      } else {
        // // console.log(`⚠️ [POST-SAVE RELOAD] NO rows reloaded for ${row.objectCode}!`);
      }
      
      // Merge fresh data with current unsaved rows (preserve unsaved data that hasn't been saved yet)
      // IMPORTANT: Don't remove unsaved rows - they may contain data the user is still editing
      setRows(prev => {
        // Keep ALL unsaved rows from previous state (these are rows user hasn't saved yet, don't delete them!)
        // This prevents row loss when saving one row while others in the objective are still being edited
        const unsavedRows = prev.filter(r => !r.isSaved);
        
        // Combine freshly loaded saved rows WITH unsaved rows that are being edited
        const mergedRows = [...freshSavedRows, ...unsavedRows];
        // // // console.log(`📦 Merged rows: ${mergedRows.length} total (${freshSavedRows.length} from DB + ${unsavedRows.length} unsaved)`);
        
        // Sort merged rows by objectCode, actionCode, successIndicatorCode
        const sortedMergedRows = getSortedRows(mergedRows);
        return sortedMergedRows;
      });
      
      // showAlert('✅ Row saved successfully! Data refreshed from database.', 'success', 'Success');
    } catch (err) {
      // Check if it's a weight validation error
      if (err.isWeightValidationError) {
        const minValue = err.minimumRequired;
        const message = `⚠️ ${err.message}\n\nMinimum Required: ${minValue}\nActual Value: ${err.actualValue}`;
        showAlert(message, 'warning', '⚠️ Weight Validation Failed');
        
        // Set tooltip error pointing to the weight field
        setTooltipError({
          rowId: row.id,
          field: 'weightValue',
          message: `SumofWeights should be greater than ${minValue}`
        });
      }
      // Check if it's a duplicate error (from DuplicateTargetException -> HTTP 409)
      else if (err.isDuplicateError || err.isPrimaryKeyError) {
        showAlert(err.message, 'warning', '⚠️ Duplicate Entry');
        
        // Set tooltip error pointing to the problematic field (composite key: objective + action + SI)
        setTooltipError({
          rowId: row.id,
          field: 'successIndicatorCode',
          message: '⚠️ This combination of Objective, Action, and Success Indicator already exists'
        });
      } else {
        showAlert(err.message, 'error', 'Save Failed');
      }
    } finally {
      setLoading(false);
    }
  };

  // Show alert before editing a saved row
  const requestEditRow = (rowId) => {
    const row = rows.find(r => r.id === rowId);
    if (!row) return;
    
    const status = row.statuscode || 'T01';
    if (status === 'T02' || status === 'T04' || status === 'T05' || status === 'T06' || status === 'T07') {
      showAlert(`Row is locked (${getRowStatusInfo(status).description}). Cannot edit.`, 'warning', 'Row Locked');
      return;
    }
    
    // For T03 (Rejected rows), allow direct editing without confirmation
    if (status === 'T03') {
      setRows(rows.map(r => {
        if (r.id === rowId) {
          return { 
            ...r, 
            isEditing: true,
            hasChanges: false,
            originalValues: { ...r }
          };
        }
        return r;
      }));
      return;
    }

    // Clear any validation errors when entering edit mode
    setTooltipError(null);
    
    showConfirmAlert('Edit Row?', 'Are you sure you want to edit this row?').then((result) => {
      if (result.isConfirmed) {
        setRows(rows.map(r => {
          if (r.id === rowId) {
            return { 
              ...r, 
              isEditing: true,
              hasChanges: false,
              originalValues: { ...r }
            };
          }
          return r;
        }));
      }
    });
  };

  // Clear all values from a row (keep row structure, remove data)
  const clearRowValues = (rowId) => {
    const row = rows.find(r => r.id === rowId);
    if (!row) return;
    
    showConfirmAlert('Clear Entry?', 'Are you sure you want to clear all values from this entry? This action cannot be undone.').then((result) => {
      if (result.isConfirmed) {
        // If row is saved, delete it from backend first
        if (row.isSaved) {
          setLoading(true);
          deleteRowFromBackend(row)
            .then(() => {
              // Remove the deleted row
              let updatedRows = rows.filter(r => r.id !== rowId);
              
              // Check if there are any remaining SAVED rows for this objective
              const remainingSavedRows = updatedRows.filter(r => r.objectCode === row.objectCode && r.isSaved);
              
              // If NO saved rows remain, add a default empty row for data entry
              if (remainingSavedRows.length === 0) {
                const objective = objectives.find(obj => obj.objectivecode === row.objectCode);
                if (objective) {
                  const autoSelectedType = unitDatatypes.length > 0 ? unitDatatypes[0].unitdatatypecode : null;
                  
                  const defaultEmptyRow = {
                    id: `obj_${row.objectCode}_${Date.now()}`,
                    objectCode: row.objectCode,
                    objectDescription: objective.objectivedescription,
                    mandatory: objective.mandatory,
                    multipleEntries: objective.multipleentries === 'Yes',
                    predefinedParameters: objective.predefinedparameters === 'Yes',
                    predefinedReferenceValues: objective.predefinedreferencevalues === 'Yes',
                    changeInTargetCriteria: objective.changeintargetcriteria === 'Yes',
                    predefinedActions: objective.predefinedactions === 'Yes',
                    weightPeriod: objective.weightperinitofactivity,
                    unit: objective.unit,
                    unitPreferred: objective.unitpreferred,
                    actionCode: '',
                    actionName: '',
                    successIndicatorCode: '',
                    siName: '',
                    siDescription: '',
                    weightInfo: null,
                    selectedWeightType: autoSelectedType,
                    targetValue: '',
                    excellent: '',
                    veryGood: '',
                    good: '',
                    fair: '',
                    poor: '',
                    isEditing: true,
                    isSaved: false,
                    hasChanges: false,
                    originalValues: null,
                    entryNumber: 1
                  };
                  
                  updatedRows = [...updatedRows, defaultEmptyRow];
                }
              }
              
              setRows(updatedRows);
              showAlert('Entry cleared and deleted successfully! New entry row added for data entry.', 'success', 'Success');
            })
            .catch(err => {
              showAlert('Error: ' + err.message, 'error', 'Error');
            })
            .finally(() => {
              setLoading(false);
            });
        } else {
          // If row is NOT saved (unsaved/draft), just remove from state
          setRows(rows.filter(r => r.id !== rowId));
          showAlert('Entry cleared successfully!', 'success', 'Success');
        }
      }
    });
  };

  // Delete Row from Backend
  const deleteRowFromBackend = async (row) => {
    try {
      const fyYear = selectedFY; // Use as-is (format: 2026-2027)
      
      // Build DELETE URL with path variables
      const deleteUrl = `${API_ENDPOINTS.TARGETS}/${fyYear}/${centrecode}/${row.objectCode}/${row.actionCode}/${row.successIndicatorCode}`;
      // // // // console.log('🗑️ Deleting row via DELETE:', deleteUrl);
      
      const response = await fetch(deleteUrl, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (!response.ok) {
        let errorMessage = 'Failed to delete row';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        throw new Error(errorMessage);
      }
      
      // // // // console.log('✅ Row deleted successfully');
      return "Row deleted successfully";
    } catch (err) {
      throw new Error('Error deleting row: ' + err.message);
    }
  };

  // Delete Row - removes row from state
  // For unsaved rows: just remove from state
  // For saved rows: call backend API to delete
  const requestDeleteRow = (rowId) => {
    const row = rows.find(r => r.id === rowId);
    if (!row) return;
    
    // For NEW unsaved rows, just remove from state (no API call)
    if (!row.isSaved) {
      showConfirmAlert('Delete Entry?', 'Are you sure you want to delete this entry').then((result) => {
        if (result.isConfirmed) {
          const updatedRows = rows.filter(r => r.id !== rowId);
          setRows(updatedRows);
          // showAlert('Entry removed successfully!', 'success', 'Success');
        }
      });
      return;
    }
    
    // For SAVED rows, check if locked
    const status = row.statuscode || 'T01';
    if (status === 'T02' || status === 'T04') {
      showAlert(`Row is locked (${getRowStatusInfo(status).description}). Cannot delete.`, 'warning', 'Row Locked');
      return;
    }
    
    showConfirmAlert('Delete Entry?', 'Are you sure you want to delete').then((result) => {
      if (result.isConfirmed) {
        setLoading(true);
        deleteRowFromBackend(row)
          .then(() => {
            // Remove the deleted row
            let updatedRows = rows.filter(r => r.id !== rowId);
            
            // Check if there are any remaining SAVED rows for this objective
            const remainingSavedRows = updatedRows.filter(r => r.objectCode === row.objectCode && r.isSaved);
            
            // If NO saved rows remain, add a default empty row for data entry
            if (remainingSavedRows.length === 0) {
              const objective = objectives.find(obj => obj.objectivecode === row.objectCode);
              if (objective) {
                const autoSelectedType = unitDatatypes.length > 0 ? unitDatatypes[0].unitdatatypecode : null;
                
                const defaultEmptyRow = {
                  id: `obj_${row.objectCode}_${Date.now()}`,
                  objectCode: row.objectCode,
                  objectDescription: objective.objectivedescription,
                  mandatory: objective.mandatory,
                  multipleEntries: objective.multipleentries === 'Yes',
                  predefinedParameters: objective.predefinedparameters === 'Yes',
                  predefinedReferenceValues: objective.predefinedreferencevalues === 'Yes',
                  changeInTargetCriteria: objective.changeintargetcriteria === 'Yes',
                  predefinedActions: objective.predefinedactions === 'Yes',
                  weightPeriod: objective.weightperinitofactivity,
                  unit: objective.unit,
                  unitPreferred: objective.unitpreferred,
                  actionCode: '',
                  actionName: '',
                  successIndicatorCode: '',
                  siName: '',
                  siDescription: '',
                  weightInfo: null,
                  selectedWeightType: autoSelectedType,
                  targetValue: '',
                  excellent: '',
                  veryGood: '',
                  good: '',
                  fair: '',
                  poor: '',
                  isEditing: true,
                  isSaved: false,
                  hasChanges: false,
                  originalValues: null,
                  entryNumber: 1
                };
                
                updatedRows = [...updatedRows, defaultEmptyRow];
              }
            }
            
            setRows(updatedRows);
           // showAlert('Row deleted successfully! New entry row added for data entry.', 'success', 'Success');
          })
          .catch(err => {
            showAlert('Error: ' + err.message, 'error', 'Error');
          })
          .finally(() => {
            setLoading(false);
          });
      }
    });
  };

  // ===== RESUBMIT REJECTED ROW =====
  // Resubmit a rejected row (T03 status) to change it back to T02 (Submitted)
  // Use new API endpoint: PUT /api/targets/resubmit with full request body
  const resubmitRejectedRow = async (row) => {
    // Show confirmation before resubmitting
    const confirmResult = await showConfirmAlert('Resubmit Entry?', 'Are you sure you want to resubmit this rejected entry for approval?');
    if (!confirmResult.isConfirmed) {
      return; // User cancelled
    }

    // Validate performance levels before resubmitting (same validation as save)
    const validationResult = validatePerformanceLevels(row);
    if (!validationResult.isValid) {
      setTooltipError({
        rowId: row.id,
        field: validationResult.field,
        message: validationResult.message
      });
      return;
    }

    try {
      setLoading(true);
      const fyYear = selectedFY;

      // Find centre short name from loaded centres
      const selectedCentreObj = centres.find(c => c.centrecode === centrecode) || null;

      // Build complete payload with all data (same structure as save but for resubmit)
      const payload = {
        financialyear: fyYear,
        centrecode: centrecode,
        objectivecode: row.objectCode,
        actioncode: row.actionCode,
        successindicatorcode: row.successIndicatorCode,
        centreshortname: selectedCentreObj ? selectedCentreObj.centreshortname : '',
        objectivedescription: row.objectDescription || '',
        actiondescription: row.actionName || '',
        successindicatordescription: row.siName || '',
        unit: row.unit || '',
        targetsetvalue: row.targetValue || '',  // Use Target value instead of excellent
        weightperunitofactivity: row.weightValue?.value || 0,
        targetcriteriavalueexcellent: row.excellent || '',
        // Include optional performance level fields if they have values
        targetcriteriavalueverygood: (row.veryGood && String(row.veryGood).trim() !== '') ? row.veryGood : null,
        targetcriteriavaluegood: (row.good && String(row.good).trim() !== '') ? row.good : null,
        targetcriteriavaluefair: (row.fair && String(row.fair).trim() !== '') ? row.fair : null,
        targetcriteriavaluepoor: (row.poor && String(row.poor).trim() !== '') ? row.poor : null,
        achievementstatuscode: null,
        achievementstatusdescription: null,
        validforpercentage: row.selectedWeightType === 'PERCENTAGE' ? 'Y' : 'N',
        targetvalueachieved: null,
        achievementweightperunitofactivity: null,
        actualachievementpercentage: null,
        remarksofcentres: '',
        remarksofhqorapexcommittee: ''
      };

      // // // // console.log('📝 Resubmit payload:', payload);

      // Call new resubmit API endpoint with PUT and request body
      const submitUrl = `${API_ENDPOINTS.TARGETS_RESUBMIT}`;
      // // // // console.log('🔄 Resubmitting row via PUT:', submitUrl);

      const response = await fetch(submitUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errorMessage = 'Failed to resubmit row';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        throw new Error(errorMessage);
      }

      const result = await response.json();
      // // // // console.log('✅ Row resubmitted successfully:', result);

      // Update row status to T02 (Submitted) and freeze it
      setRows(rows.map(r =>
        r.id === row.id ? { ...r, statuscode: 'T02', isEditing: false, hasChanges: false, remarksofcentres: '' } : r
      ));

      // Clear any tooltip errors
      setTooltipError(null);

      showAlert('Entry resubmitted successfully!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  // ===== APPROVER WORKFLOW FUNCTIONS (Only for APR role) =====
  
  // Request approval for a row
  const requestApproveRow = (rowId) => {
    const row = rows.find(r => r.id === rowId);
    if (!row) return;

    showConfirmAlert('Approve Entry?', 'Are you sure want to approve this entry?').then((result) => {
      if (result.isConfirmed) {
        approveRowToBackend(row);
      }
    });
  };

  // Approve row to backend
  const approveRowToBackend = async (row) => {
    try {
      setLoading(true);
      const fyYear = selectedFY;

      const payload = {
        financialyear: fyYear,
        centrecode: centrecode,
        objectivecode: row.objectCode,
        actioncode: row.actionCode,
        successindicatorcode: row.successIndicatorCode,
        approvalstatus: 'APPROVED',
        approvalremarks: '',
        approvedby: userid,
        approvedat: new Date().toISOString()
      };

      const response = await fetch(API_ENDPOINTS.TARGETS_APPROVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errorMessage = 'Failed to approve row';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        throw new Error(errorMessage);
      }

      // Update row status
      setRows(rows.map(r =>
        r.id === row.id 
          ? { ...r, approvalStatus: 'APPROVED', approvedBy: userid, approvedAt: new Date().toISOString() } 
          : r
      ));

      showAlert('Entry approved successfully!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  // Request rejection with remarks
  const requestRejectRow = (rowId) => {
    const row = rows.find(r => r.id === rowId);
    if (!row) return;

    // Show remarks modal
    setRemarksData({ rowId, remarks: '' });
    setShowRemarksModal(true);
  };

  // Submit rejection with remarks
  const submitRejectWithRemarks = async () => {
    if (!remarksData.remarks || remarksData.remarks.trim() === '') {
      showAlert('Please enter rejection remarks', 'warning', 'Remarks Required');
      return;
    }

    const row = rows.find(r => r.id === remarksData.rowId);
    if (!row) return;

    try {
      setLoading(true);
      const fyYear = selectedFY;

      const payload = {
        financialyear: fyYear,
        centrecode: centrecode,
        objectivecode: row.objectCode,
        actioncode: row.actionCode,
        successindicatorcode: row.successIndicatorCode,
        approvalstatus: 'REJECTED',
        remarksofcentres: remarksData.remarks.trim(),
        approvedby: userid,
        approvedat: new Date().toISOString()
      };

      const response = await fetch(API_ENDPOINTS.TARGETS_REJECT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errorMessage = 'Failed to reject row';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        throw new Error(errorMessage);
      }

      // Update row status
      setRows(rows.map(r =>
        r.id === row.id 
          ? { ...r, approvalStatus: 'REJECTED', remarksofcentres: remarksData.remarks.trim(), approvedBy: userid, approvedAt: new Date().toISOString() } 
          : r
      ));

      setShowRemarksModal(false);
      setRemarksData({ rowId: null, remarks: '' });
      showAlert('Entry rejected with remarks!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  // ===== STATUS CODE HELPER FUNCTIONS =====
  // Get status info: color, label, editable flag
  const getRowStatusInfo = (statuscode) => {
    const statuses = {
      'T01': { label: '📝 Saved', color: '#e6f4ff', borderColor: '#0066cc', textColor: '#0066cc', icon: '📝', editable: true, description: 'Targets Setting - Editable', showButtons: true },
      'T02': { label: '🔒 Submitted', color: '#fff3cd', borderColor: '#ff9800', textColor: '#ff6600', icon: '🔒', editable: false, description: 'Submitted for Approval - Locked', showButtons: true },
      'T03': { label: '⚠️ Rejected', color: '#ffe6e6', borderColor: '#dc3545', textColor: '#dc3545', icon: '⚠️', editable: true, description: 'Sent for Resubmission - Editable', hasRejection: true, showButtons: true },
      'T04': { label: '✓ Approved', color: '#d4edda', borderColor: '#28a745', textColor: '#155724', icon: '✓', editable: false, description: 'Approved by Centre Level - Locked', showButtons: true },
      'T05': { label: '🤔 Clarification', color: '#fff8e1', borderColor: '#fbc02d', textColor: '#f57f17', icon: '🤔', editable: false, description: 'Clarification Required', showButtons: true },
      'T06': { label: '� Review', color: '#f3e5f5', borderColor: '#9c27b0', textColor: '#6a1b9a', icon: '🔍', editable: false, description: 'Under Review', showButtons: true },
      'T07': { label: '✅ Sanctioned', color: '#e8f5e9', borderColor: '#4caf50', textColor: '#1b5e20', icon: '✅', editable: false, description: 'Sanctioned - Locked', showButtons: true }
    };
    return statuses[statuscode] || statuses['T01'];
  };

  // Check if row is editable based on status
  const isRowEditable = (statuscode) => {
    const info = getRowStatusInfo(statuscode);
    return info.editable;
  };

  // Check if row should show action buttons (always show, but may be disabled)
  const canShowActionButtons = (statuscode) => {
    return true;  // Always show buttons, disable them based on status
  };

  // Check if buttons should be disabled (locked statuses)
  const areButtonsDisabled = (statuscode) => {
    // T02 (Submitted), T04 (Approved), T05 (Clarification), T06 (Review), T07 (Sanctioned) are locked
    return statuscode === 'T02' || statuscode === 'T04' || statuscode === 'T05' || statuscode === 'T06' || statuscode === 'T07';
  };

  // Add a new entry row for an objective that allows multiple entries
  // Inserts the new entry directly below the last existing entry for that objective
  const addNewEntryForObjective = async (objectCode) => {
    // Get metadata from objectives array
    const objective = objectives.find(o => o.objectivecode === objectCode);
    if (!objective) return;
    
      // ✅ FIX: Define defaultWeight properly
  const defaultWeight = weights[objectCode];  // Add this line

    // Check if objective allows multiple entries - if not, show error
    const allowsMultiple = objective.multipleentries === 'Yes';
    if (!allowsMultiple) {
      showAlert('This objective allows only ONE entry. Cannot add more.', 'info', 'Single Entry Only');
      return;
    }
    
    // Check if form is locked
    if (isFormSubmitted) {
      showAlert('Form is locked - Already submitted. Cannot add new entries.', 'warning', 'Form Locked');
      return;
    }

    // Count existing entries for this objective
    const existingEntries = rows.filter(r => r.objectCode === objectCode);

    // Don't pre-select a default action - let user choose
    const defaultActionCode = '';
    const defaultActionName = '';

    // Get first active unitDatatype from backend (auto-select for multipleEntries)
    // For multipleEntries = 'Yes', Type should be auto-selected, not user-selectable
    const autoSelectedType = unitDatatypes.length > 0 ? unitDatatypes[0].unitdatatypecode : null;

    // Create new row
    const newRow = {
      id: `obj_${objectCode}_${Date.now()}`,
      objectCode: objectCode,
      objectDescription: objective.objectivedescription,
      // Metadata from API
      mandatory: objective.mandatory,
      multipleEntries: true,
      predefinedParameters: objective.predefinedparameters === 'Yes',
      predefinedReferenceValues: objective.predefinedreferencevalues === 'Yes',
      changeInTargetCriteria: objective.changeintargetcriteria === 'Yes',
      predefinedActions: objective.predefinedactions === 'Yes',
      weightPeriod: objective.weightperinitofactivity,
      unit: objective.unit,
      unitPreferred: objective.unitpreferred,
      // Entry fields (auto-select default action if available)
      actionCode: defaultActionCode,
      actionName: defaultActionName,
      successIndicatorCode: '',
      siName: '',
      siDescription: '',
      weightInfo: null,
      selectedWeightType: autoSelectedType,  // Auto-selected from backend unitDatatypes for multipleEntries
      targetValue: '',  // Initialize target value
      excellent: '',
      veryGood: '',
      good: '',
      fair: '',
      poor: '',
      isEditing: true,
      isSaved: false,
      hasChanges: false,
      originalValues: null,
      entryNumber: existingEntries.length + 1
    };

    // Insert new row directly after the last existing entry for the objective
    setRows(prev => {
      const idx = prev.map(r => r.objectCode).lastIndexOf(objectCode);
      if (idx === -1) {
        return [...prev, newRow];
      }
      return [...prev.slice(0, idx + 1), newRow, ...prev.slice(idx + 1)];
    });

    // If we have a default action, fetch its success indicators to populate options
    if (defaultActionCode) {
      fetchSuccessIndicators(objectCode, defaultActionCode);
    }

    // Ensure weight info is loaded for this objective
    if (!defaultWeight) {
      fetchWeightAndUpdateRow(objectCode);
    }

    // // // // console.log(`New entry #${newRow.entryNumber} added for ${objectCode}`);
  };

  // Get count of entries for an objective
  const getEntriesCount = (objectCode) => {
    return rows.filter(r => r.objectCode === objectCode).length;
  };

  // Check if objective allows adding more entries
  const canAddMoreEntries = (objectCode) => {
    const objective = objectives.find(o => o.objectivecode === objectCode);
    return objective && objective.multipleentries === 'Yes';
  };

  // Format date to dd/mm/yyyy (with slashes)
  const formatDateDDMMYYYY = (dateStr) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr + 'T00:00:00');
      if (isNaN(date.getTime())) return dateStr;  // Return original if invalid
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}-${month}-${year}`;  // Use hyphens for DD-MM-YYYY format
    } catch (e) {
      return dateStr;  // Return original on error
    }
  };

  // Format value: detect if date (YYYY-MM-DD) and convert to DD-MM-YYYY, else return as-is
  const formatCellValue = (value) => {
    if (!value || value === '') return '';
    
    // Check if value matches date pattern YYYY-MM-DD
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (datePattern.test(String(value).trim())) {
      // It's a date - convert to DD-MM-YYYY format
      try {
        const date = new Date(value + 'T00:00:00');
        if (isNaN(date.getTime())) return value;  // Return original if invalid
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;  // Use hyphens for PDF display
      } catch (e) {
        return value;  // Return original on error
      }
    }
    
    // Return numeric or other string values as-is
    return value;
  };

  // Helper function: Get unitType object from code
  const getUnitTypeByCode = (typeCode) => {
    return unitDatatypes.find(ut => ut.unitdatatypecode === typeCode);
  };

  // Helper function: Check if type is a Range type (Number Range, Percentage Range, etc.)
  const isRangeType = (unitType) => {
    if (!unitType) return false;
    const description = unitType.unitdatatypecodedescription || '';
    const isRange = description.toLowerCase().includes('range');
    if (isRange) {
      // // // // console.log('✅ Range Type Detected:', description);
    }
    return isRange;
  };

  // ===== APPROVAL FUNCTIONS =====

  // Approve single target
  const approveSingleTarget = async (row) => {
    try {
      const url = `${API_ENDPOINTS.TARGETS || '/api/targets'}/approve/${selectedFY}/${centrecode}/${row.actionCode}/${row.successIndicatorCode}`;
      const payload = { userid: userid };
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to approve target');
        } catch (parseErr) {
          throw new Error('Failed to approve target');
        }
      }

      // Try to parse response as JSON, but handle empty responses
      let result = null;
      try {
        const text = await response.text();
        if (text && text.trim()) {
          result = JSON.parse(text);
        }
      } catch (parseErr) {
        console.warn('Response parsing warning (non-critical):', parseErr.message);
        result = { success: true };
      }
      
      console.log('✅ Target approved successfully!');
      
      // Update row status to approved
      setRows(rows.map(r =>
        r.id === row.id ? { ...r, statuscode: 'T04', centrelevelapproveduserid: userid } : r
      ));

      showAlert('Target approved successfully!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    }
  };

  // Reject single target  
  const rejectSingleTarget = async (row) => {
    try {
      // Prompt for remarks
      const { value: remarks } = await Swal.fire({
        title: 'Reject Target',
        input: 'textarea',
        inputLabel: 'Remarks for Rejection',
        inputPlaceholder: 'Enter reason for rejection...',
        inputAttributes: {
          'aria-label': 'Enter remarks'
        },
        showCancelButton: true,
        confirmButtonText: 'Reject',
        confirmButtonColor: '#dc3545',
        cancelButtonText: 'Cancel'
      });

      if (remarks === undefined) return; // User clicked Cancel

      const url = `${API_ENDPOINTS.TARGETS || '/api/targets'}/reject/${selectedFY}/${centrecode}/${row.actionCode}/${row.successIndicatorCode}`;
      const payload = { userid: userid, remarks: remarks || '' };
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        try {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to reject target');
        } catch (parseErr) {
          throw new Error('Failed to reject target');
        }
      }

      // Try to parse response as JSON, but handle empty responses
      let result = null;
      try {
        const text = await response.text();
        if (text && text.trim()) {
          result = JSON.parse(text);
        }
      } catch (parseErr) {
        console.warn('Response parsing warning (non-critical):', parseErr.message);
        result = { success: true };
      }
      
      console.log('✅ Target rejected successfully!');
      
      // Update row status to rejected
      setRows(rows.map(r =>
        r.id === row.id ? { ...r, statuscode: 'T03', centrelevelapproveduserid: userid, remarksofcentres: remarks } : r
      ));

      showAlert('Target rejected successfully!', 'success', 'Success');
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    }
  };

  // Approve all targets
  const approveAllTargets = async () => {
    try {
      console.log('🟢 [APPROVE ALL] Starting approval process...');
      console.log('   - FY:', selectedFY);
      console.log('   - Centre:', centrecode);
      console.log('   - UserID:', userid);
      console.log('   - Total Rows:', rows.length);
      
      setLoading(true);
      const url = `${API_ENDPOINTS.TARGETS || '/api/targets'}/approveall`;
      const payload = { 
        financialyear: selectedFY,
        centrecode: centrecode,
        userid: userid 
      };
      
      console.log('📤 [APPROVE ALL] Sending request to:', url);
      console.log('   Payload:', payload);
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log('📥 [APPROVE ALL] Response status:', response.status, response.statusText);

      if (!response.ok) {
        try {
          const errorData = await response.json();
          console.error('❌ [APPROVE ALL] API Error:', errorData);
          throw new Error(errorData.message || 'Failed to approve all targets');
        } catch (parseErr) {
          throw new Error('Failed to approve all targets');
        }
      }

      // Try to parse response as JSON, but handle empty responses
      let result = null;
      try {
        const text = await response.text();
        if (text && text.trim()) {
          result = JSON.parse(text);
          console.log('✅ [APPROVE ALL] Success response:', result);
        } else {
          console.log('✅ [APPROVE ALL] Success (empty response body)');
        }
      } catch (parseErr) {
        console.warn('✅ [APPROVE ALL] Response parsing warning (non-critical):', parseErr.message);
        result = { success: true };
      }
      
      // Update all rows to approved status
      setRows(rows.map(r => ({ ...r, statuscode: 'T04', centrelevelapproveduserid: userid })));
      
      // Disable buttons after successful approval
      setApproveRejectDone(true);

      showAlert('All targets approved successfully!', 'success', 'Success');
    } catch (err) {
      console.error('❌ [APPROVE ALL] Exception:', err.message);
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  // Reject all targets
  const rejectAllTargets = async () => {
    try {
      console.log('🔴 [REJECT ALL] Starting rejection process...');
      
      // Prompt for remarks
      const { value: remarks } = await Swal.fire({
        title: 'Reject All Targets',
        input: 'textarea',
        inputLabel: 'Remarks for Rejection',
        inputPlaceholder: 'Enter reason for rejecting all targets...',
        inputAttributes: {
          'aria-label': 'Enter remarks'
        },
        showCancelButton: true,
        confirmButtonText: 'Reject All',
        confirmButtonColor: '#dc3545',
        cancelButtonText: 'Cancel'
      });

      if (remarks === undefined) {
        console.log('⚪ [REJECT ALL] User cancelled rejection');
        return;
      }

      console.log('🔴 [REJECT ALL] Starting rejection with remarks...');
      console.log('   - FY:', selectedFY);
      console.log('   - Centre:', centrecode);
      console.log('   - UserID:', userid);
      console.log('   - Remarks:', remarks);
      console.log('   - Total Rows:', rows.length);

      setLoading(true);
      const url = `${API_ENDPOINTS.TARGETS || '/api/targets'}/rejectall`;
      const payload = { 
        financialyear: selectedFY,
        centrecode: centrecode,
        userid: userid,
        remarks: remarks || ''
      };
      
      console.log('📤 [REJECT ALL] Sending request to:', url);
      console.log('   Payload:', payload);
      
      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      console.log('📥 [REJECT ALL] Response status:', response.status, response.statusText);

      if (!response.ok) {
        try {
          const errorData = await response.json();
          console.error('❌ [REJECT ALL] API Error:', errorData);
          throw new Error(errorData.message || 'Failed to reject all targets');
        } catch (parseErr) {
          throw new Error('Failed to reject all targets');
        }
      }

      // Try to parse response as JSON, but handle empty responses
      let result = null;
      try {
        const text = await response.text();
        if (text && text.trim()) {
          result = JSON.parse(text);
          console.log('✅ [REJECT ALL] Success response:', result);
        } else {
          console.log('✅ [REJECT ALL] Success (empty response body)');
        }
      } catch (parseErr) {
        console.warn('✅ [REJECT ALL] Response parsing warning (non-critical):', parseErr.message);
        result = { success: true };
      }
      
      // Update all rows to rejected status
      setRows(rows.map(r => ({ ...r, statuscode: 'T03', centrelevelapproveduserid: userid, remarksofcentres: remarks })));
      
      // Disable buttons after successful rejection
      setApproveRejectDone(true);

      showAlert('All targets rejected successfully!', 'success', 'Success');
    } catch (err) {
      console.error('❌ [REJECT ALL] Exception:', err.message);
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  // ===== END APPROVAL FUNCTIONS =====

  // Get range display format for criteria values
  // Uses form field names (excellent, veryGood, good, fair, poor) for real-time display
  // Matches the PDF formatting logic for consistency
  const getRangeDisplay = (field, value, row) => {
    // Use form field names (excellent, veryGood, etc.) - these have real-time submitted values
    // NOT database fields (targetcriteriavalue*) which are only populated after save
    const excellentVal = parseFloat(row.excellent) || 0;
    const veryGoodVal = parseFloat(row.veryGood) || 0;
    const goodVal = parseFloat(row.good) || 0;
    const fairVal = parseFloat(row.fair) || 0;
    const poorVal = parseFloat(row.poor) || 0;

    // Determine if dealing with decimals
    const values = [excellentVal, veryGoodVal, goodVal, fairVal, poorVal];
    const isDecimalScale = values.some(v => !Number.isInteger(v));

    const numValue = parseFloat(value) || 0;

    // Range logic that matches PDF formatting
    if (isDecimalScale) {
      // Decimal scale: show range format (0.75-0.99) not just >=
      if (numValue >= excellentVal) return `>=${excellentVal.toFixed(2)}`;
      if (numValue >= veryGoodVal) return `${veryGoodVal.toFixed(2)}-${(excellentVal - 0.01).toFixed(2)}`;
      if (numValue >= goodVal) return `${goodVal.toFixed(2)}-${(veryGoodVal - 0.01).toFixed(2)}`;
      if (numValue >= fairVal) return `${fairVal.toFixed(2)}-${(goodVal - 0.01).toFixed(2)}`;
      return `${poorVal.toFixed(2)}-${(fairVal - 0.01).toFixed(2)}`;
    } else {
      // Integer scale: show range format like "80-99"
      if (numValue >= excellentVal) return `>=${excellentVal}`;
      if (numValue >= veryGoodVal) return `${veryGoodVal}-${excellentVal - 1}`;
      if (numValue >= goodVal) return `${goodVal}-${veryGoodVal - 1}`;
      if (numValue >= fairVal) return `${fairVal}-${goodVal - 1}`;
      return `<${fairVal}`;
    }
  };

  // Render input field based on selected weight type
  const renderWeightInput = (row, field) => {
    const value = row[field];
    
    // Get the unitDatatype object to determine the actual dbDataType
    const selectedTypeCode = row.selectedWeightType || 'D01';
    const unitType = unitDatatypes.find(ut => ut.unitdatatypecode === selectedTypeCode);
    const dbDataType = unitType?.dbdatatype?.toUpperCase();  // Default to NUMBER
    const isRange = isRangeType(unitType);
    
    // // // // console.log(`📊 renderWeightInput - Row: ${row.id}, Field: ${field}, TypeCode: ${selectedTypeCode}, DB Type: ${dbDataType}, IsRange: ${isRange}, Value: ${value}`);
    
    const isDisabled = isCentreLocked();
    
    // Check if this row has default values applied (objective 011A) - these rows are read-only except save button
    const hasDefaultValues = row.defaultsApplied === true;
    
    // Check if this is a single-entry objective (multipleentries = 'No')
    const isSingleEntry = !row.multipleEntries;  // multipleEntries = false means single-entry
    const status = row.statuscode || 'T01';
    
    // SPECIAL CASE: If row has default values applied (obj 011A), disable all performance fields - show as read-only
    if (hasDefaultValues && !row.isSaved) {
      // Display value clearly in disabled field
      let displayValue = '';
      const isRangeType_val = isRangeType(unitType);
      
      if (dbDataType === 'DATE') {
        displayValue = value ? formatDateDDMMYYYY(value) : '-';
      } else if (isRangeType_val && value) {
        // For range types: show range format
        displayValue = getRangeDisplay(field, value, row);
      } else {
        displayValue = value !== null && value !== '' ? value : '-';
      }
      return (
        <input 
          type="text"
          className="form-control form-control-sm"
          value={displayValue}
          disabled={true}
          style={{backgroundColor: '#f0f0f0', cursor: 'not-allowed', fontWeight: 'bold', color: '#495057'}}
          title="These values are pre-filled with defaults and cannot be edited"
        />
      );
    }
    
    // AFTER SAVING: Check based on STATUS CODE
    if (row.isSaved && !row.isEditing) {
      // For DATE type: show formatted date, otherwise show value or range format
      let displayValue = '';
      const isRangeType_val = isRangeType(unitType);
      
      if (dbDataType === 'DATE') {
        displayValue = value ? formatDateDDMMYYYY(value) : '-';
      } else if (isRangeType_val && value) {
        // For range types: show range format (e.g., "91-99" instead of "91")
        displayValue = getRangeDisplay(field, value, row);
      } else {
        displayValue = value !== null && value !== '' ? value : '-';
      }
      return (
        <small className="text-muted" style={{textAlign: 'center',fontSize:'0.8rem', fontWeight: isRangeType_val ? '700' : 'normal', color: isRangeType_val ? '#0066cc' : '#999'}}>
          {displayValue}
        </small>
      );
    }
    
    // Performance level fields logic based on STATUS CODE:
    // T01 (Draft): EDITABLE
    // T02 (Submitted): DISABLED
    // T03 (Resubmit): EDITABLE
    // T04 (Approved): DISABLED
    // NEW entries (not saved): ALWAYS ENABLED (except Budget objectives)
    // BUDGET objectives: ALWAYS DISABLED (auto-filled, no manual changes)
    // OBJECTIVE 011A: ALWAYS DISABLED - has fixed default performance values
    let isPerformanceFieldDisabled = false;
    
    // Check if this is a single-entry objective
    const objective = objectives.find(obj => obj.objectivecode === row.objectCode);
    
    // Excellent column is always disabled since it's auto-populated from Target
    if (field === 'excellent') {
      isPerformanceFieldDisabled = true;
    } else if (row.objectCode === '011A') {
      // Special case: 011A has fixed default performance values that cannot be changed
      isPerformanceFieldDisabled = true;
    } else if (hasDefaultValues) {
      // Objective 011A and similar with defaults are always disabled
      isPerformanceFieldDisabled = true;
    } else if (row.isSaved && row.statuscode) {
      const isEditable = isRowEditable(row.statuscode);
      isPerformanceFieldDisabled = !isEditable;
    } else if (row.isSaved && !row.isEditing) {
      // Saved row without explicit status, not in edit mode: DISABLED
      isPerformanceFieldDisabled = true;
    } else if (!row.isSaved) {
      // New/fresh entry: ALWAYS ENABLED
      isPerformanceFieldDisabled = false;
    } else if (row.isSaved && row.isEditing) {
      // Editing a saved row: Enable based on objective type
      isPerformanceFieldDisabled = isSingleEntry ? false : (!row.successIndicatorCode || isDisabled);
    } else {
      // Multi-entry, not saved yet, SI required
      isPerformanceFieldDisabled = isSingleEntry ? false : (!row.successIndicatorCode || isDisabled);
    }

    // Field labels for placeholders
    const fieldLabels = {
      excellent: 'Excellent',
      veryGood: 'Very Good',
      good: 'Good',
      fair: 'Fair',
      poor: 'Poor'
    };

    // Determine if field is mandatory
    const isMandatory = field === 'excellent';
    
    // Check if there's an error for THIS specific field
    const hasError = tooltipError?.rowId === row.id && tooltipError?.field === field;
    const errorClass = hasError ? 'is-invalid' : '';

    // Get financial year date range for date validation
    const fyDates = getFinancialYearDates(selectedFY);

    // For DATE type: date picker with FY restrictions
    if (dbDataType === 'DATE') {
      const isOutsideFY = value && fyDates && (value < fyDates.fromDate || value > fyDates.toDate);
      // Make excellent column read-only for all rows
      const isExcellentField = field === 'excellent';
      const isExcellentReadOnly = isExcellentField;
      
      return (
        <div style={{position: 'relative'}}>
          <input 
            type="date" 
            className={`form-control form-control-sm ${errorClass} ${isOutsideFY ? 'is-invalid' : ''}`}
            value={value || ''} 
            onChange={(e) => {
              // Skip change if excellent field (readonly)
              if (isExcellentReadOnly) return;
              
              const selectedDate = e.target.value;
              // Validate date is within FY
              if (selectedDate && fyDates && !isDateWithinFinancialYear(selectedDate, selectedFY)) {
                setTooltipError({
                  rowId: row.id,
                  field: field,
                  message: `📅 Date must be within FY ${selectedFY} (${formatDateDDMMYYYY(fyDates.fromDate)} to ${formatDateDDMMYYYY(fyDates.toDate)})`
                });
                return;
              }
              // Clear error if date is valid
              if (tooltipError?.rowId === row.id && tooltipError?.field === field) {
                setTooltipError(null);
              }
              handleFieldChange(row.id, field, selectedDate);
            }}
            onKeyDown={(e) => {
              // Block all keyboard input - date picker selection only
              e.preventDefault();
            }}
            onInput={(e) => {
              // If user tries to manually type a date, validate it immediately
              const inputDate = e.target.value;
              if (inputDate && fyDates && !isDateWithinFinancialYear(inputDate, selectedFY)) {
                // Keep the current value, prevent out-of-range input
                e.target.value = value || '';
              }
            }}
            onFocus={(e) => {
              // Ensure proper month display on calendar open
              if (fyDates) {
                const minDate = new Date(fyDates.fromDate);
                const maxDate = new Date(fyDates.toDate);
                // // // // console.log(`📅 FY Range: ${fyDates.fromDate} to ${fyDates.toDate} (${minDate.toLocaleDateString()} to ${maxDate.toLocaleDateString()})`);
              }
            }}
            disabled={isPerformanceFieldDisabled || isExcellentReadOnly}
            readOnly={isExcellentReadOnly}
            min={fyDates?.fromDate || ''}
            max={fyDates?.toDate || ''}
            style={{
              fontSize: '0.75rem', 
              padding: '0.3rem 0.4rem', 
              fontWeight: '500', 
              border: isOutsideFY ? '2px solid #dc3545' : '1px solid #dee2e6',
              backgroundColor: isExcellentReadOnly ? '#f0f0f0' : (isOutsideFY ? '#fff5f5' : '#fff'),
              cursor: isPerformanceFieldDisabled || isExcellentReadOnly ? 'not-allowed' : 'pointer'
            }}
            title={isExcellentReadOnly 
              ? `⭐ Excellent is readonly - Auto-populated from Target`
              : (isMandatory 
                ? `Mandatory - Select date within FY ${selectedFY} (${formatDateDDMMYYYY(fyDates?.fromDate)} to ${formatDateDDMMYYYY(fyDates?.toDate)})` 
                : `Optional - Select date within FY ${selectedFY} (${formatDateDDMMYYYY(fyDates?.fromDate)} to ${formatDateDDMMYYYY(fyDates?.toDate)})`)}
          />
        </div>
      );
    } else if (dbDataType === 'Percentage' || dbDataType === 'Percentage Range') {
      // PERCENTAGE or DECIMAL: 1-100 range (excluding 0, negative, and above 100)
      const isRangeType_val = isRangeType(unitType);
      const rangeText = isRangeType_val && value ? getRangeDisplay(field, value, row) : '';
      
      // // // // console.log(`🎯 PERCENTAGE/DECIMAL Field: ${field}, Value: ${value}, IsRangeType: ${isRangeType_val}, RangeText: ${rangeText}`);
      
      // Validate percentage value is between 1-100
      const validatePercentage = (val) => {
        if (val === '' || val === null || val === undefined) return true; // Empty is ok
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return false; // Invalid number
        if (numVal < 1 || numVal > 100) {
          showAlert('⚖️ Percentage must be between 1 and 100 (excluding 0 and negative values)', 'warning', 'Invalid Percentage');
          return false;
        }
        return true;
      };
      
      return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%'}}>
          <input 
            type="number" 
            min="1" 
            max="100" 
            className={`form-control form-control-sm ${errorClass}`}
            placeholder={isMandatory ? 'Required (1-100)' : 'Optional (1-100)'}
            value={value || ''} 
            onChange={(e) => {
              if (validatePercentage(e.target.value)) {
                handleFieldChange(row.id, field, e.target.value);
              } else {
                e.target.value = value || ''; // Revert to previous value
              }
            }}
            onInput={(e) => {
              // Allow only numeric characters
              const numericValue = e.target.value.replace(/[^0-9.]/g, '');
              if (numericValue !== e.target.value) {
                e.target.value = numericValue;
              }
            }}
            disabled={isPerformanceFieldDisabled}
            title={isMandatory 
              ? `Mandatory - 1-100 (Percentage)${isRangeType_val ? ' (Range Type)' : ''}` 
              : `Optional - 1-100 (Percentage)${isRangeType_val ? ' (Range Type)' : ''}`}
            style={{
              fontSize: '0.75rem'
            }}
          />
          {/* Show range pattern for Range types - both when value exists and when empty */}
          {isRangeType_val && (
            <small style={{
              fontSize: '0.65rem',
              fontWeight: '600',
              color: '#0066cc',
              backgroundColor: '#f0f7ff',
              padding: '2px 4px',
              borderRadius: '2px',
              textAlign: 'center',
              border: '1px solid #b3d7f0'
            }}>
              {value && rangeText}
            </small>
          )}
        </div>
      );
    } else {
      // Default NUMBER type
      const isRangeType_val = isRangeType(unitType);
      const rangeText = isRangeType_val && value ? getRangeDisplay(field, value, row) : '';
      
      // // // // console.log(`🔢 NUMBER Field: ${field}, Value: ${value}, IsRangeType: ${isRangeType_val}, RangeText: ${rangeText}`);
      
      return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%'}}>
          <input 
            type="number" 
            min="0"
            className={`form-control form-control-sm ${errorClass}`}
            placeholder={isMandatory ? 'Required' : 'Optional'}
            value={value || ''} 
            onChange={(e) => handleFieldChange(row.id, field, e.target.value)}
            onInput={(e) => {
              // Allow only numeric characters
              const numericValue = e.target.value.replace(/[^0-9.]/g, '');
              if (numericValue !== e.target.value) {
                e.target.value = numericValue;
                handleFieldChange(row.id, field, numericValue);
              }
            }}
            disabled={isPerformanceFieldDisabled}
            title={isMandatory 
              ? `Mandatory${isRangeType_val ? ' (Range Type)' : ''}` 
              : `Optional${isRangeType_val ? ' (Range Type)' : ''}`}
            style={{
              fontSize: '0.75rem'
            }}
          />
          {/* Show range guidance for Range types - ONLY show when value exists */}
          {isRangeType_val && value && (
            <small style={{
              fontSize: '0.75rem',
              fontWeight: '600',
              color: '#0066cc',
              backgroundColor: '#f0f7ff',
              padding: '2px 4px',
              borderRadius: '2px',
              textAlign: 'center',
              border: '1px solid #b3d7f0'
            }}>
              {rangeText}
            </small>
          )}
        </div>
      );
    }
  };

  // Render Target input based on weight type (DATE, PERCENTAGE, or NUMBER)
  // The Target value is used as the primary target value (targetsetvalue in payload)
  // When Target is updated, auto-populate to Excellent column
  const renderTargetInput = (row) => {
    const value = row.targetValue;
    
    // Get the unitDatatype object to determine the actual dbDataType
    const selectedTypeCode = row.selectedWeightType || 'D01';
    const unitType = unitDatatypes.find(ut => ut.unitdatatypecode === selectedTypeCode);
    const dbDataType = unitType?.dbdatatype?.toUpperCase() || 'NUMBER';  // Default to NUMBER
    
    const isDisabled = isCentreLocked();
    
    if (!row.isEditing && row.isSaved) {
      // Display target value when not editing and saved
      let displayValue = '';
      
      if (dbDataType === 'DATE') {
        displayValue = value ? formatDateDDMMYYYY(value) : '-';
      } else {
        // Target always shows as plain value (NOT in range format)
        displayValue = value !== null && value !== '' ? value : '-';
      }
      return (
        <small className="text-muted" style={{fontSize: '0.8rem'}}>
          {displayValue}
        </small>
      );
    }

    const status = row.statuscode || 'T01';
    let isFieldDisabled = false;
    
    // Check if row is locked
    if (row.isSaved && row.statuscode) {
      const isEditable = isRowEditable(row.statuscode);
      isFieldDisabled = !isEditable;
    } else if (row.isSaved && !row.isEditing) {
      isFieldDisabled = true;
    }
    
    // Get financial year date range for date validation
    const fyDates = getFinancialYearDates(selectedFY);
    
    // Handle target value change with auto-population to excellent
    // IMPORTANT: Always update Excellent when Target changes (not just when Excellent is empty)
    // For DATE type: validate that date is within financial year
    const handleTargetChange = (newValue) => {
      // For DATE type: validate before allowing change
      if (dbDataType === 'DATE' && newValue && fyDates) {
        if (!isDateWithinFinancialYear(newValue, selectedFY)) {
          setTooltipError({
            rowId: row.id,
            field: 'targetValue',
            message: `📅 Date must be within FY ${selectedFY} (${formatDateDDMMYYYY(fyDates.fromDate)} to ${formatDateDDMMYYYY(fyDates.toDate)})`
          });
          return;
        }
        // Clear error if date is valid
        if (tooltipError?.rowId === row.id && tooltipError?.field === 'targetValue') {
          setTooltipError(null);
        }
      }
      
      // Update targetValue in state
      const updatedRows = rows.map(r => {
        if (r.id === row.id) {
          const updatedRow = { ...r, targetValue: newValue };
          // ALWAYS auto-populate to excellent when target changes (dynamic update)
          // EXCEPT for 011A - 011A has fixed default values that should not change
          // Update ALWAYS, even if newValue is empty, to keep Excellent and Target in sync
          if (row.objectCode !== '011A') {
            updatedRow.excellent = newValue;
          }
          return updatedRow;
        }
        return r;
      });
      setRows(updatedRows);
    };
    
    if (dbDataType === 'DATE') {
      // DATE input with FY validation
      const isOutsideFY = value && fyDates && (value < fyDates.fromDate || value > fyDates.toDate);
      const hasError = tooltipError?.rowId === row.id && tooltipError?.field === 'targetValue';
      
      return (
        <div style={{position: 'relative'}}>
          <input 
            type="date" 
            className={`form-control form-control-sm ${hasError ? 'is-invalid' : ''} ${isOutsideFY ? 'is-invalid' : ''}`}
            placeholder="Date"
            value={value || ''} 
            onChange={(e) => handleTargetChange(e.target.value)}
            disabled={isFieldDisabled}
            min={fyDates?.fromDate || ''}
            max={fyDates?.toDate || ''}
            style={{
              fontSize: '0.75rem',
              padding: '0.35rem',
              borderRadius: '3px',
              border: isOutsideFY ? '2px solid #dc3545' : '1px solid #dee2e6',
              backgroundColor: isOutsideFY ? '#fff5f5' : '#fff',
              cursor: isFieldDisabled ? 'not-allowed' : 'pointer'
            }}
            title={`Date must be within FY ${selectedFY} (${formatDateDDMMYYYY(fyDates?.fromDate)} to ${formatDateDDMMYYYY(fyDates?.toDate)})`}
          />
        </div>
      );
    } else if (dbDataType === 'PERCENTAGE' || dbDataType === 'DECIMAL') {
      // PERCENTAGE or DECIMAL input - 1-100 only (excluding 0, negative, and above 100)
      const isRangeType_val = isRangeType(unitType);
      const rangeText = isRangeType_val && value ? getRangeDisplay('targetValue', value, row) : '';
      
      // // // // console.log(`🎯 TARGET PERCENTAGE Field: IsRange: ${isRangeType_val}, Value: ${value}, RangeText: ${rangeText}`);
      
      // Validate percentage value is between 1-100
      const validatePercentage = (val) => {
        if (val === '' || val === null || val === undefined) return true; // Empty is ok
        const numVal = parseFloat(val);
        if (isNaN(numVal)) return false; // Invalid number
        if (numVal < 1 || numVal > 100) {
          showAlert('⚖️ Percentage must be between 1 and 100 (excluding 0 and negative values)', 'warning', 'Invalid Percentage');
          return false;
        }
        return true;
      };
      
      return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%'}}>
          <input 
            type="number" 
            min="1" 
            max="100" 
            className={`form-control form-control-sm`}
            placeholder="1-100"
            value={value || ''} 
            onChange={(e) => {
              if (validatePercentage(e.target.value)) {
                handleTargetChange(e.target.value);
              } else {
                e.target.value = value || ''; // Revert to previous value
              }
            }}
            onInput={(e) => {
              // Allow only numeric characters
              const numericValue = e.target.value.replace(/[^0-9.]/g, '');
              if (numericValue !== e.target.value) {
                e.target.value = numericValue;
              }
            }}
            disabled={isFieldDisabled}
            title={isRangeType_val ? `Target value (Range Type: 1-100)` : 'Target value (1-100: Percentage)'}
            style={{
              fontSize: '0.9rem',
              padding: '0.35rem',
              borderRadius: '3px',
              fontWeight: 'bold'
            }}
          />
          {/* Show range guidance for Range types - ONLY show when value exists */}
          {isRangeType_val && value && (
            <small style={{
              fontSize: '0.65rem',
              color: '#0066cc',
              backgroundColor: '#f0f7ff',
              padding: '2px 4px',
              border: '1px solid #b3d7f0',
              borderRadius: '3px',
              whiteSpace: 'nowrap',
              cursor: 'default'
            }}>
              🎯 {rangeText}
            </small>
          )}
        </div>
      );
    } else {
      // Default NUMBER input
      const isRangeType_val = isRangeType(unitType);
      const rangeText = isRangeType_val && value ? getRangeDisplay('targetValue', value, row) : '';
      
      // // // // console.log(`🔢 TARGET NUMBER Field: IsRange: ${isRangeType_val}, Value: ${value}, RangeText: ${rangeText}`);
      
      return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '0.2rem', width: '100%'}}>
          <input 
            type="number" 
            min="0"
            className={`form-control form-control-sm`}
            placeholder="Number"
            value={value || ''} 
            onChange={(e) => handleTargetChange(e.target.value)}
            onInput={(e) => {
              // Allow only numeric characters
              const numericValue = e.target.value.replace(/[^0-9.]/g, '');
              if (numericValue !== e.target.value) {
                e.target.value = numericValue;
              }
            }}
            disabled={isFieldDisabled}
            title={isRangeType_val ? `Target value (Range Type)` : 'Target value'}
            style={{
              fontSize: '0.9rem',
              padding: '0.35rem',
              borderRadius: '3px',
              fontWeight: 'bold'
            }}
          />
          {/* Show range guidance for Range types - ONLY show when value exists */}
          {isRangeType_val && value && (
            <small style={{
              fontSize: '0.65rem',
              color: '#0066cc',
              backgroundColor: '#f0f7ff',
              padding: '2px 4px',
              border: '1px solid #b3d7f0',
              borderRadius: '3px',
              whiteSpace: 'nowrap',
              cursor: 'default'
            }}>
              🎯 {rangeText}
            </small>
          )}
        </div>
      );
    }
  };

  // Calculate total weight from saved rows only
  // Calculate total weight for an objective (sums weights from all saved rows)
  // This is the master calculation function used for dynamic total weight updates
  // Handles both single-entry and multi-entry objectives correctly
  const calculateTotalWeightForObjective = (objectCode, rowsParam = null) => {
    // Accept optional rowsParam to handle closure issues when called from saveRow
    // If rowsParam is provided (from saveRow with updated rows), use it
    // Otherwise use rows from closure (from useEffect)
    const rowsToUse = rowsParam !== null ? rowsParam : rows;
    
    // Get the objective to check if it's single-entry or multiple-entry
    const objective = objectives.find(obj => obj.objectivecode === objectCode);
    const isSingleEntry = objective && objective.multipleentries === 'No';
    
    //// console.log(`\n📊 [CALC WEIGHT] ObjectCode: ${objectCode} | Total Rows: ${rowsToUse.length}`);
    
    // For multiple-entry objectives: only include SAVED rows to show confirmed weights
    // For single-entry objectives: include saved rows (unsaved are in draft)
    const relevantRows = rowsToUse.filter(r => {
      if (r.objectCode !== objectCode) return false;
      // Only count SAVED rows for total weight calculation (confirmed entries only)
      if (!r.isSaved) return false;
      
      // IMPORTANT: EXCLUDE rows with target value = 0 or empty/null (applies to ALL types)
      // Convert to number for comparison - works for both date strings and numeric values
      const numValue = typeof r.targetValue === 'number' 
        ? r.targetValue 
        : parseFloat(r.targetValue || '0');
      
      // For date types (D01), also check that it's not "0" string
      if (r.selectedWeightType === 'D01') {
        const dateVal = String(r.targetValue || '').trim();
        const isZeroValue = dateVal === '0' || numValue === 0;
        const isIncluded = dateVal.length > 0 && !isZeroValue && !isNaN(numValue) && numValue > 0;
        // console.log(`   Row ID: ${r.id} | Type: D01 | TargetVal: "${r.targetValue}" | NumVal: ${numValue} | IsZero: ${isZeroValue} | Include: ${isIncluded}`);
        return isIncluded;
      }
      
      // For numeric types, MUST be > 0 (exclude 0, null, undefined, empty)
      const isIncluded = numValue > 0 && !isNaN(numValue);
      // console.log(`   Row ID: ${r.id} | TargetVal: ${r.targetValue} | ParsedNum: ${numValue} | NumCheck: ${numValue > 0} | NaNCheck: ${!isNaN(numValue)} | Weight: ${r.weightperunitofactivity} | Include: ${isIncluded}`);
      
      // Return false if value is 0, NaN, negative, or null
      return isIncluded;
    });

    // console.log(`   ✅ Relevant Rows for ${objectCode}: ${relevantRows.length}`);

    const totalWeight = relevantRows.reduce((sum, row) => {
      // Use weightperunitofactivity from that row
      let weight = 0;
      if (row.weightperunitofactivity && typeof row.weightperunitofactivity === 'number') {
        weight = row.weightperunitofactivity;
      } else if (row.weightValue && typeof row.weightValue === 'object' && row.weightValue.value) {
        // Fallback: check weightValue object structure
        weight = parseFloat(row.weightValue.value) || 0;
      } else if (row.weightValue && typeof row.weightValue === 'number') {
        // Fallback: check if weightValue is a number directly
        weight = row.weightValue;
      }
      // console.log(`  Target Value: ${weight} |  Adding weight: ${weight} | Running total: ${sum + weight}`);
      return sum + weight;
    }, 0);
    
    // console.log(`   📊 FINAL Total Weight for ${objectCode}: ${totalWeight.toFixed(2)}\n`);
    
    // Always return a value (even if 0) to display in badge
    // Format to 2 decimal places for consistency
    return totalWeight.toFixed(2);
  };

  // Check if an objective is auto-filled Budget type (percentage-based with fixed values)
  // Check if an objective is single-entry (multipleentries = 'No')
  const isSingleEntryObjective = (objectCode) => {
    const objective = objectives.find(obj => obj.objectivecode === objectCode);
    return objective && objective.multipleentries === 'No';
  };

  // Helper: Extract financial year dates (from and to)
  const getFinancialYearDates = (fyString) => {
    // fyString format: "2026-2027"
    if (!fyString) return null;
    const [fromYear, toYear] = fyString.split('-').map(y => y.trim());
    if (!fromYear || !toYear) return null;
    // Financial year typically starts April 1st and ends March 31st
    // So 2026-2027 means April 1, 2026 to March 31, 2027
    return {
      fromDate: `${fromYear}-04-01`,
      toDate: `${toYear}-03-31`
    };
  };

  // Helper: Validate date is within financial year
  const isDateWithinFinancialYear = (dateStr, fyString) => {
    if (!dateStr || !fyString) return false;
    const fyDates = getFinancialYearDates(fyString);
    if (!fyDates) return false;
    return dateStr >= fyDates.fromDate && dateStr <= fyDates.toDate;
  };

  // Helper: Compare two dates (for DATE weight type)
  const compareDates = (date1, date2) => {
    // Returns: -1 if date1 < date2, 0 if equal, 1 if date1 > date2
    if (!date1 || !date2) return 0;
    if (date1 < date2) return -1;
    if (date1 > date2) return 1;
    return 0;
  };

  // Comprehensive validation for performance level fields
  // MANDATORY fields: Target, Excellent (ALWAYS validate)
  // OPTIONAL fields: Very Good, Good, Fair, Poor (ONLY validate if user enters a value)
  const validatePerformanceLevels = (row) => {
    const selectedTypeCode = row.selectedWeightType || 'D01';  // Use unitdatatypecode
    
    // Find the unitDatatype to get its dbdatatype
    const unitType = unitDatatypes.find(ut => ut.unitdatatypecode === selectedTypeCode);
    const dbDataType = unitType?.dbdatatype?.toUpperCase() || 'NUMBER';  // Default to NUMBER
    
    // ===== MANDATORY FIELD VALIDATION: TARGET =====
    if (!row.targetValue && row.targetValue !== 0) {
      return {
        isValid: false,
        field: 'targetValue',
        message: '🎯 Target is MANDATORY'
      };
    }

    // Validate Target based on dbDataType
    if (dbDataType === 'DATE') {
      if (!isDateWithinFinancialYear(row.targetValue, selectedFY)) {
        return {
          isValid: false,
          field: 'targetValue',
          message: `📅 Target date must be within FY ${selectedFY}`
        };
      }
    } else if (dbDataType === 'DECIMAL' || dbDataType === 'PERCENTAGE') {
      const targetNum = parseFloat(row.targetValue);
      if (isNaN(targetNum) || targetNum < 0 || targetNum > 100) {
        return {
          isValid: false,
          field: 'targetValue',
          message: '📊 Target percentage must be between 0-100'
        };
      }
    } else {
      const targetNum = parseFloat(row.targetValue);
      if (isNaN(targetNum)) {
        return {
          isValid: false,
          field: 'targetValue',
          message: '🔢 Target must be a valid number'
        };
      }
    }
    
    // ===== MANDATORY FIELD VALIDATION: EXCELLENT =====
    if (!row.excellent && row.excellent !== 0) {
      return {
        isValid: false,
        field: 'excellent',
        message: '⭐ Excellent is MANDATORY'
      };
    }

    // Validate Excellent based on dbDataType and non-negative check
    const excellentNum = parseFloat(row.excellent);
    if (isNaN(excellentNum)) {
      return {
        isValid: false,
        field: 'excellent',
        message: '⭐ Excellent must be a valid number'
      };
    }
    if (excellentNum < 0) {
      return {
        isValid: false,
        field: 'excellent',
        message: '⭐ Excellent cannot be negative'
      };
    }
    
    // For Range types: Excellent cannot be 0
    if (isRangeType(unitType) && excellentNum === 0) {
      return {
        isValid: false,
        field: 'excellent',
        message: '⭐ Excellent cannot be 0 for Range Type'
      };
    }
    
    if (dbDataType === 'PERCENTAGE' || dbDataType === 'DECIMAL') {
      if (excellentNum > 100) {
        return {
          isValid: false,
          field: 'excellent',
          message: '⭐ Excellent must be between 0-100 for percentage types'
        };
      }
    }

    if (dbDataType === 'DATE') {
      // ===== DATE TYPE: MANDATORY EXCELLENT VALIDATION =====
      if (!isDateWithinFinancialYear(row.excellent, selectedFY)) {
        return {
          isValid: false,
          field: 'excellent',
          message: `📅 Excellent date must be within FY ${selectedFY}`
        };
      }

      // ===== DATE TYPE: OPTIONAL FIELDS VALIDATION (Only if user enters values) =====
      let previousValue = row.excellent;

      // Very Good is OPTIONAL - validate ONLY if user enters a value
      const veryGoodVal = String(row.veryGood || '').trim();
      if (veryGoodVal !== '') {
        if (!isDateWithinFinancialYear(veryGoodVal, selectedFY)) {
          return {
            isValid: false,
            field: 'veryGood',
            message: `⚠️ Very Good date must be after Excellent (${formatDateDDMMYYYY(row.excellent)})`
          };
        }
        if (compareDates(veryGoodVal, previousValue) <= 0) {
          return {
            isValid: false,
            field: 'veryGood',
            message: `⚠️ Very Good date must be after Excellent (${formatDateDDMMYYYY(row.excellent)})`
          };
        }
        previousValue = veryGoodVal;
      }

      // Good is OPTIONAL - validate ONLY if user enters a value
      const goodVal = String(row.good || '').trim();
      if (goodVal !== '') {
        if (!isDateWithinFinancialYear(goodVal, selectedFY)) {
          return {
            isValid: false,
            field: 'good',
            message: `⚠️ Good date must be after ${veryGoodVal ? 'Very Good' : 'Excellent'} (${formatDateDDMMYYYY(previousValue)})`
          };
        }
        if (compareDates(goodVal, previousValue) <= 0) {
          return {
            isValid: false,
            field: 'good',
            message: `⚠️ Good date must be after ${veryGoodVal ? 'Very Good' : 'Excellent'} (${formatDateDDMMYYYY(previousValue)})`
          };
        }
        previousValue = goodVal;
      }

      // Fair is OPTIONAL - validate ONLY if user enters a value
      const fairVal = String(row.fair || '').trim();
      if (fairVal !== '') {
        if (!isDateWithinFinancialYear(fairVal, selectedFY)) {
          return {
            isValid: false,
            field: 'fair',
            message: `⚠️ Fair date must be after ${goodVal ? 'Good' : (veryGoodVal ? 'Very Good' : 'Excellent')} (${formatDateDDMMYYYY(previousValue)})`
          };
        }
        if (compareDates(fairVal, previousValue) <= 0) {
          return {
            isValid: false,
            field: 'fair',
            message: `⚠️ Fair date must be after ${goodVal ? 'Good' : (veryGoodVal ? 'Very Good' : 'Excellent')} (${formatDateDDMMYYYY(previousValue)})`
          };
        }
        previousValue = fairVal;
      }

      // Poor is OPTIONAL - validate ONLY if user enters a value
      const poorVal = String(row.poor || '').trim();
      if (poorVal !== '') {
        if (!isDateWithinFinancialYear(poorVal, selectedFY)) {
          return {
            isValid: false,
            field: 'poor',
            message: `⚠️ Poor date must be after ${fairVal ? 'Fair' : (goodVal ? 'Good' : (veryGoodVal ? 'Very Good' : 'Excellent'))} (${formatDateDDMMYYYY(previousValue)})`
          };
        }
        if (compareDates(poorVal, previousValue) <= 0) {
          return {
            isValid: false,
            field: 'poor',
            message: `⚠️ Poor date must be after ${fairVal ? 'Fair' : (goodVal ? 'Good' : (veryGoodVal ? 'Very Good' : 'Excellent'))} (${formatDateDDMMYYYY(previousValue)})`
          };
        }
      }
    } else {
      // ===== NUMBER/PERCENTAGE TYPE: MANDATORY EXCELLENT VALIDATION =====
      const excellentVal = excellentNum; // Already validated above

      // ===== NUMBER/PERCENTAGE TYPE: OPTIONAL FIELDS VALIDATION (Only if user enters values) =====
      // Very Good is OPTIONAL - validate ONLY if user enters a value
      if (row.veryGood !== null && row.veryGood !== '' && String(row.veryGood).trim() !== '') {
        const veryGoodVal = parseFloat(row.veryGood);
        if (isNaN(veryGoodVal)) {
          return {
            isValid: false,
            field: 'veryGood',
            message: '📈 Very Good must be a valid number'
          };
        }
        if (veryGoodVal < 0) {
          return {
            isValid: false,
            field: 'veryGood',
            message: '📈 Very Good cannot be negative'
          };
        }
        // For Range types: Very Good cannot be 0
        if (isRangeType(unitType) && veryGoodVal === 0) {
          return {
            isValid: false,
            field: 'veryGood',
            message: '📈 Very Good cannot be 0 for Range Type'
          };
        }
        if (dbDataType === 'PERCENTAGE' || dbDataType === 'DECIMAL') {
          if (veryGoodVal > 100) {
            return {
              isValid: false,
              field: 'veryGood',
              message: '📈 Very Good must be between 0-100 for percentage types'
            };
          }
        }
        // Skip comparison if value is 0 (means skip this level)
        if (!isNaN(veryGoodVal) && veryGoodVal !== 0 && veryGoodVal >= excellentVal) {
          return {
            isValid: false,
            field: 'veryGood',
            message: `📈 Very Good (${veryGoodVal}) must be less than Excellent (${excellentVal})`
          };
        }
      }

      // Good is OPTIONAL - validate ONLY if user enters a value
      if (row.good !== null && row.good !== '' && String(row.good).trim() !== '') {
        const goodVal = parseFloat(row.good);
        if (isNaN(goodVal)) {
          return {
            isValid: false,
            field: 'good',
            message: '✓ Good must be a valid number'
          };
        }
        if (goodVal < 0) {
          return {
            isValid: false,
            field: 'good',
            message: '✓ Good cannot be negative'
          };
        }
        // For Range types: Good cannot be 0
        if (isRangeType(unitType) && goodVal === 0) {
          return {
            isValid: false,
            field: 'good',
            message: '✓ Good cannot be 0 for Range Type'
          };
        }
        if (dbDataType === 'PERCENTAGE' || dbDataType === 'DECIMAL') {
          if (goodVal > 100) {
            return {
              isValid: false,
              field: 'good',
              message: '✓ Good must be between 0-100 for percentage types'
            };
          }
        }
        if (!isNaN(goodVal)) {
          const compareWith = (row.veryGood !== null && row.veryGood !== '' && String(row.veryGood).trim() !== '') 
            ? parseFloat(row.veryGood) 
            : excellentVal;
          // Skip comparison if value is 0 (means skip this level)
          if (goodVal !== 0 && goodVal >= compareWith) {
            return {
              isValid: false,
              field: 'good',
              message: `✓ Good (${goodVal}) must be less than ${(row.veryGood !== null && row.veryGood !== '') ? 'Very Good' : 'Excellent'} (${compareWith})`
            };
          }
        }
      }

      // Fair is OPTIONAL - validate ONLY if user enters a value
      if (row.fair !== null && row.fair !== '' && String(row.fair).trim() !== '') {
        const fairVal = parseFloat(row.fair);
        if (isNaN(fairVal)) {
          return {
            isValid: false,
            field: 'fair',
            message: '⬇️ Fair must be a valid number'
          };
        }
        if (fairVal < 0) {
          return {
            isValid: false,
            field: 'fair',
            message: '⬇️ Fair cannot be negative'
          };
        }
        // For Range types: Fair cannot be 0
        if (isRangeType(unitType) && fairVal === 0) {
          return {
            isValid: false,
            field: 'fair',
            message: '⬇️ Fair cannot be 0 for Range Type'
          };
        }
        if (dbDataType === 'PERCENTAGE' || dbDataType === 'DECIMAL') {
          if (fairVal > 100) {
            return {
              isValid: false,
              field: 'fair',
              message: '⬇️ Fair must be between 0-100 for percentage types'
            };
          }
        }
        if (!isNaN(fairVal)) {
          const compareWith = (row.good !== null && row.good !== '' && String(row.good).trim() !== '')
            ? parseFloat(row.good)
            : ((row.veryGood !== null && row.veryGood !== '' && String(row.veryGood).trim() !== '')
              ? parseFloat(row.veryGood)
              : excellentNum);
          // Skip comparison if value is 0 (means skip this level)
          if (fairVal !== 0 && fairVal >= compareWith) {
            return {
              isValid: false,
              field: 'fair',
              message: `⬇️ Fair (${fairVal}) must be less than ${(row.good !== null && row.good !== '') ? 'Good' : (row.veryGood !== null && row.veryGood !== '') ? 'Very Good' : 'Excellent'} (${compareWith})`
            };
          }
        }
      }

      // Poor is OPTIONAL - validate ONLY if user enters a value
      if (row.poor !== null && row.poor !== '' && String(row.poor).trim() !== '') {
        const poorVal = parseFloat(row.poor);
        if (isNaN(poorVal)) {
          return {
            isValid: false,
            field: 'poor',
            message: '❌ Poor must be a valid number'
          };
        }
        if (poorVal < 0) {
          return {
            isValid: false,
            field: 'poor',
            message: '❌ Poor cannot be negative'
          };
        }
        // For Range types: Poor cannot be 0
        if (isRangeType(unitType) && poorVal === 0) {
          return {
            isValid: false,
            field: 'poor',
            message: '❌ Poor cannot be 0 for Range Type'
          };
        }
        if (dbDataType === 'PERCENTAGE' || dbDataType === 'DECIMAL') {
          if (poorVal > 100) {
            return {
              isValid: false,
              field: 'poor',
              message: '❌ Poor must be between 0-100 for percentage types'
            };
          }
        }
        if (!isNaN(poorVal)) {
          const compareWith = (row.fair !== null && row.fair !== '' && String(row.fair).trim() !== '')
            ? parseFloat(row.fair)
            : ((row.good !== null && row.good !== '' && String(row.good).trim() !== '')
              ? parseFloat(row.good)
              : ((row.veryGood !== null && row.veryGood !== '' && String(row.veryGood).trim() !== '')
                ? parseFloat(row.veryGood)
                : excellentNum));
          // Skip comparison if value is 0 (means skip this level)
          if (poorVal !== 0 && poorVal >= compareWith) {
            return {
              isValid: false,
              field: 'poor',
              message: `❌ Poor (${poorVal}) must be less than ${(row.fair !== null && row.fair !== '') ? 'Fair' : (row.good !== null && row.good !== '') ? 'Good' : (row.veryGood !== null && row.veryGood !== '') ? 'Very Good' : 'Excellent'} (${compareWith})`
            };
          }
        }
      }
    }

    // ===== ALL VALIDATION PASSED =====
    // Row has valid Target + Excellent (mandatory), and any optional fields that were entered are valid
    return { isValid: true };
  };

  // Get the first row for an objective to check if it's the first row
  const getFirstRowForObjective = (objectCode) => {
    const objRows = rows.filter(r => r.objectCode === objectCode);
    return objRows.length > 0 ? objRows[0] : null;
  };
  // Helper: Sort rows by objectCode, actionCode, and successIndicatorCode
  const getSortedRows = (rowsToSort) => {
    return [...rowsToSort].sort((a, b) => {
      // Primary: objectCode
      if (a.objectCode !== b.objectCode) {
        return a.objectCode.localeCompare(b.objectCode);
      }
      // Secondary: actionCode  
      if (a.actionCode !== b.actionCode) {
        return a.actionCode.localeCompare(b.actionCode);
      }
      // Tertiary: successIndicatorCode
      return a.successIndicatorCode.localeCompare(b.successIndicatorCode);
    });
  };

  // Helper: Sort objectives by objectivecode
  const getSortedObjectives = (objectiveList) => {
    return [...objectiveList].sort((a, b) => {
      return a.objectivecode.localeCompare(b.objectivecode);
    });
  };

  // Get last row for objective - uses sorted rows to ensure correct "Add Entry" button placement
  const getLastRowForObjective = (objectCode) => {
    const objRows = rows.filter(r => r.objectCode === objectCode);
    if (objRows.length === 0) return null;
    // Sort before getting last row
    const sortedObjRows = getSortedRows(objRows);
    return sortedObjRows[sortedObjRows.length - 1];
  };

  // Check if there's an unsaved row for the objective
  // Used to control visibility of "+Add Entry" button
  const hasUnsavedRowForObjective = (objectCode) => {
    const unsavedRows = rows.filter(r => r.objectCode === objectCode && !r.isSaved);
    // // console.log(`[Button Visibility] Checking objective ${objectCode} - Unsaved rows: ${unsavedRows.length}`);
    return unsavedRows.length > 0;
  };

  // Check if centre is locked (selected and not empty)
  const isCentreLocked = () => {
    return centrecode && centrecode.trim() !== '';
  };

  // Check if an objective is restricted to HQ only
  const isObjectiveRestrictedToHQ = (mandatory) => {
    return mandatory === 'HQ';
  };

  // Check if current centre is HQ
  const isCurrentCentreHQ = () => {
    if (!centrecode) return false;
    return centrecode === '13' || 
      (centres.find(c => c.centrecode === centrecode)?.centreshortname === 'HQ');
  };

  // Export data to Excel (sorted by objectCode - SAVED RECORDS ONLY)
  const exportToExcel = () => {
    try {
      // Filter ONLY saved records
      const savedRows = rows.filter(r => r.isSaved);
      
      if (savedRows.length === 0) {
        showAlert('No saved records to export', 'warning', 'No Data');
        return;
      }
      
      // Get headers
      const headers = ['Objective Code', 'Objective Description', 'Action', 'Success Indicator', 'Type', 'Target', 'Weight', 'Excellent', 'Very Good', 'Good', 'Fair', 'Poor'];
      
      // Sort saved rows by objectCode before exporting
      const sortedRows = [...savedRows].sort((a, b) => {
        return (a.objectCode || '').localeCompare(b.objectCode || '');
      });
      
      // Prepare rows data with proper date formatting
      const exportData = sortedRows.map(row => [
        row.objectCode || '',
        row.objectDescription || '',
        row.actionName || '',
        row.siName || '',
        unitDatatypes.find(t => t.unitdatatypecode === row.selectedWeightType)?.unitdatatypecodedescription || '',
        formatCellValue(row.targetValue) || '',
        row.weightValue?.value || row.weightValue || '',
        formatCellValue(row.excellent) || '',
        formatCellValue(row.veryGood) || '',
        formatCellValue(row.good) || '',
        formatCellValue(row.fair) || '',
        formatCellValue(row.poor) || ''
      ]);

      // Create CSV content
      const csvContent = [
        headers.join(','),
        ...exportData.map(row => 
          row.map(cell => {
            const cellStr = String(cell || '');
            return cellStr.includes(',') ? `"${cellStr}"` : cellStr;
          }).join(',')
        )
      ].join('\n');

      // Create blob and download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      const centre = centres.find(c => c.centrecode === centrecode);
      const fileName = `TargetSettings_${centre?.centreshortname || 'Export'}_${selectedFY}_${new Date().toISOString().split('T')[0]}.csv`;
      
      link.setAttribute('href', url);
      link.setAttribute('download', fileName);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      showAlert(`✅ Exported ${sortedRows.length} saved record(s) to ${fileName}`, 'success', 'Export Complete');
    } catch (err) {
      console.error('Export failed:', err);
      showAlert('Failed to export data', 'error', 'Export Error');
    }
  };


const exportToPDF = async () => {
  // 1. Initial Filter
  const savedRows = rows.filter(r => r.isSaved && r.targetValue && r.targetValue !== '0');

  if (savedRows.length === 0) {
    showAlert('No saved records to export', 'warning', 'No Data');
    return;
  }

  setIsPDFGenerating(true);

  setTimeout(() => {
    try {
      // --- HELPERS ---
      const getNum = (val) => {
        const n = parseFloat(val);
        return isNaN(n) ? 0 : n;
      };

      const formatDate = (val) => {
        if (!val) return '';
        const dateStr = String(val).trim();
        const pattern = /^\d{4}-\d{2}-\d{2}$/;
        if (pattern.test(dateStr)) {
          const [y, m, d] = dateStr.split('-');
          return `${d}-${m}-${y}`;
        }
        return dateStr;
      };

      const formatPerformanceValue = (val, typeCode, row) => {
        if (!val && val !== 0) return '';
        const unitType = unitDatatypes.find(ut => ut.unitdatatypecode === typeCode);
        if (isRangeType(unitType) && row) {
          // Use form field names for performance criteria (excellent, veryGood, good, fair, poor)
          const excellentVal = getNum(row.excellent);
          const veryGoodVal = getNum(row.veryGood);
          const goodVal = getNum(row.good);
          const fairVal = getNum(row.fair);
          const poorVal = getNum(row.poor);
          const values = [excellentVal, veryGoodVal, goodVal, fairVal, poorVal];
          const isDecimalScale = values.some(v => !Number.isInteger(v));
          const numValue = parseFloat(val) || 0;
          
          if (isDecimalScale) {
            // Decimal scale: show range format (0.75-0.99) matching data entry display
            if (numValue >= excellentVal) return `>=${excellentVal.toFixed(2)}`;
            if (numValue >= veryGoodVal) return `${veryGoodVal.toFixed(2)}-${(excellentVal - 0.01).toFixed(2)}`;
            if (numValue >= goodVal) return `${goodVal.toFixed(2)}-${(veryGoodVal - 0.01).toFixed(2)}`;
            if (numValue >= fairVal) return `${fairVal.toFixed(2)}-${(goodVal - 0.01).toFixed(2)}`;
            return `${poorVal.toFixed(2)}-${(fairVal - 0.01).toFixed(2)}`;
          } else {
            // Integer scale: show range format like "80-99"
            if (numValue >= excellentVal) return `>=${excellentVal}`;
            if (numValue >= veryGoodVal) return `${veryGoodVal}-${excellentVal - 1}`;
            if (numValue >= goodVal) return `${goodVal}-${veryGoodVal - 1}`;
            if (numValue >= fairVal) return `${fairVal}-${goodVal - 1}`;
            return `<${fairVal}`;
          }
        }
        return formatDate(val);
      };

      // --- DATA PREP ---
      const centrePDF = centres.find(c => c.centrecode === centrecode);
      const centreDisplay = centrePDF ? `${centrePDF.centreshortname} - ${centrePDF.centrelongname}` : 'All Centres';
      const today = new Date();
      const timestamp = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
      const totalWeightCalc = savedRows.reduce((s, r) => s + getNum(r.weightperunitofactivity), 0).toFixed(2);

      const groupedData = {};
      savedRows.forEach(row => {
        const groupKey = `${row.objectCode}-${row.objectDescription}`;
        if (!groupedData[groupKey]) {
          groupedData[groupKey] = {
            objectCode: row.objectCode || 'N/A',
            objectDescription: row.objectDescription || '',
            rows: [],
            totalWeight: 0
          };
        }
        groupedData[groupKey].rows.push(row);
        groupedData[groupKey].totalWeight += getNum(row.weightperunitofactivity);
      });

      const pdfContent = [];

      // Build Groups
      Object.keys(groupedData).sort().forEach((groupKey) => {
        const group = groupedData[groupKey];

        pdfContent.push({
          table: {
            widths: ['*', 100], 
            body: [[
              { text: `${group.objectCode} - ${group.objectDescription}`, fillColor: '#0066cc', color: 'white', bold: true, fontSize: 10, margin: [0, 2, 0, 2] },
              { text: `Total Weight: ${group.totalWeight.toFixed(2)}`, fillColor: '#e6f4ff', alignment: 'right', bold: true, fontSize: 10, color: '#0066cc', margin: [0, 2, 0, 2] }
            ]]
          },
          margin: [0, 5, 0, 0]
        });

        const tableBody = [[
          { text: 'SL', style: 'tableHeader' },
          { text: 'Action', style: 'tableHeader' },
          { text: 'Success Indicator', style: 'tableHeader' },
          { text: 'Type', style: 'tableHeader' },
          { text: 'Target', style: 'tableHeader' },
          { text: 'Weight', style: 'tableHeader' },
          { text: 'Excellent', style: 'tableHeader' },
          { text: 'V.Good', style: 'tableHeader' },
          { text: 'Good', style: 'tableHeader' },
          { text: 'Fair', style: 'tableHeader' },
          { text: 'Poor', style: 'tableHeader' }
        ]];

        group.rows.forEach((row, idx) => {
          const bgColor = idx % 2 === 0 ? '#ffffff' : '#f8f9fa';
          const unitType = unitDatatypes.find(ut => ut.unitdatatypecode === row.selectedWeightType);
          const typeDesc = unitType ? unitType.unitdatatypecodedescription : row.selectedWeightType;

          tableBody.push([
            { text: (idx + 1).toString(), fontSize: 8, alignment: 'center', fillColor: bgColor },
            { text: row.actionName || '', fontSize: 9, fillColor: bgColor },
            { text: row.siName || '', fontSize: 9, fillColor: bgColor },
            { text: typeDesc || '', fontSize: 8, alignment: 'center', fillColor: bgColor },
            { text: formatDate(row.targetValue), fontSize: 8, alignment: 'center', fillColor: bgColor, bold: true },
            { text: getNum(row.weightperunitofactivity).toString(), fontSize: 8, alignment: 'center', fillColor: bgColor, bold: true },
            { text: formatPerformanceValue(row.excellent, row.selectedWeightType, row), fontSize: 8, alignment: 'center', fillColor: bgColor },
            { text: formatPerformanceValue(row.veryGood, row.selectedWeightType, row), fontSize: 8, alignment: 'center', fillColor: bgColor },
            { text: formatPerformanceValue(row.good, row.selectedWeightType, row), fontSize: 8, alignment: 'center', fillColor: bgColor },
            { text: formatPerformanceValue(row.fair, row.selectedWeightType, row), fontSize: 8, alignment: 'center', fillColor: bgColor },
            { text: formatPerformanceValue(row.poor, row.selectedWeightType, row), fontSize: 8, alignment: 'center', fillColor: bgColor }
          ]);
        });

        pdfContent.push({
          table: {
            headerRows: 1,
            widths: [20, 110, 158, 50, 60, 40, 50, 50, 50, 50, 50], 
            body: tableBody,
            keepWithHeaderRows: 1
          },
          layout: {
            hLineWidth: (i) => (i === 0 || i === 1) ? 1 : 0.5,
            vLineWidth: () => 0.5,
            hLineColor: () => '#aaaaaa',
            vLineColor: () => '#dddddd'
          },
          margin: [0, 0, 0, 15]
        });
      });

      // --- PDF DEFINITION ---
      const docDefinition = {
        pageSize: 'A4',
        pageOrientation: 'landscape',
        // TOP MARGIN (65) matches the height of our fixed header
        pageMargins: [30, 70, 30, 40], 
        
        header: (currentPage, pageCount) => {
          return {
            margin: [30, 15, 30, 0],
            table: {
              widths: ['*'],
              body: [[
                {
                  stack: [
                    { text: `PRIS Group Incentive Target Setting Report - ${selectedFY}`, fontSize: 14, bold: true, margin: [0, 0, 0, 5] },
                    {
                      columns: [
                        { text: `Date: ${timestamp}`, fontSize: 12, bold:true },
                        { text: `Centre: ${centreDisplay}`,alignment: 'center', fontSize: 12 ,bold:true },
                        { text: `Target Total: ${totalWeightCalc}`, fontSize: 12, alignment: 'right', bold:true }
                      ]
                    }
                  ],
                  fillColor: '#0d6efd',
                  color: 'white',
                  padding: [10, 10, 10, 10]
                }
              ]]
            },
            layout: 'noBorders'
          };
        },

        content: pdfContent,

        styles: {
          tableHeader: {
            fontSize: 8,
            bold: true,
            fillColor: '#f0f0f0',
            alignment: 'center',
            margin: [0, 3, 0, 3]
          }
        },

        footer: (currentPage, pageCount) => ({
          text: `Page ${currentPage} of ${pageCount}`,
          alignment: 'center',
          fontSize: 9,
          margin: [0, 15, 0, 0]
        })
      };

      pdfMake.createPdf(docDefinition).download(`Target_Report_${timestamp}.pdf`);
      showAlert('PDF Generated successfully', 'success');

    } catch (err) {
      console.error(err);
      showAlert('Export failed: ' + err.message, 'error');
    } finally {
      setIsPDFGenerating(false);
    }
  }, 200);
};


 // Comprehensive validation and submit all data
  const validateAndSubmitAllData = async () => {
    // Step 1: Check if centre is selected
    if (!centrecode || centrecode.trim() === '') {
      showAlert('Please select a centre before submitting', 'warning', 'Centre Required');
      return;
    }

    // Step 2: Check if centre is HQ (centre code 13)
    const isHQCentre = centrecode === '13';

    // Step 3: Get ALL objectives (will be filtered during validation)
    let applicableObjectives = objectives;

    if (applicableObjectives.length === 0) {
      showAlert('No objectives available', 'info', 'No Data');
      return;
    }

    // Step 4: Check MANDATORY objectives - ensure ALL rows are SAVED (no unsaved/editing rows)
    // For HQ objectives (mandatory='HQ'): Only validate if user is at centre 13 (HQ)
    // For regular mandatory (mandatory='Yes'): Always validate
    const missingObjectives = [];
    const incompleteObjectives = [];
    
    for (const obj of applicableObjectives) {
      let isMandatory = false;
      
      // Check if this objective is mandatory for current centre
      if (obj.mandatory === 'Yes') {
        // Regular mandatory for all centres
        isMandatory = true;
      } else if (obj.mandatory === 'HQ' && isHQCentre) {
        // HQ-only mandatory objectives - only validate if at HQ centre (13)
        isMandatory = true;
      }
      
      // If mandatory, check that ALL rows are saved (no unsaved/editing rows)
      if (isMandatory) {
        // Get ALL rows first to see total picture
        const allRowsTotal = rows.filter(r => r.objectCode === obj.objectivecode);
        
        // // // // console.log(`\n${'='.repeat(80)}`);
        // // // // console.log(`🔍 DETAILED VALIDATION FOR: ${obj.objectivecode}`);
        // // // // console.log(`📊 Total rows in state: ${allRowsTotal.length}`);
        
        // Show ALL rows (including empty ones)
        allRowsTotal.forEach((r, idx) => {
          const hasActionCode = r.actionCode && r.actionCode.trim() !== '';
          const hasSiCode = r.successIndicatorCode && r.successIndicatorCode.trim() !== '';
          const hasTarget = r.targetValue !== null && r.targetValue !== '' && r.targetValue !== undefined;
          const isStarted = hasActionCode && hasSiCode;
          const hasStatus = r.statuscode && r.statuscode !== '';
          
          // // // // console.log(`  [${idx + 1}] ID: ${r.id.substring(0, 20)}... | Action: ${hasActionCode ? '✅' : '❌'} | SI: ${hasSiCode ? '✅' : '❌'} | Target: ${hasTarget ? '✅' : '❌'} | Started: ${isStarted ? 'YES' : 'NO'} | Status: "${r.statuscode}" | Editing: ${r.isEditing}`);
        });
        
        // Get rows that have actionCode + SI started
        const rowsWithActionAndSI = rows.filter(r => 
          r.objectCode === obj.objectivecode && 
          r.actionCode && 
          r.actionCode.trim() !== '' &&
          r.successIndicatorCode && 
          r.successIndicatorCode.trim() !== ''
        );
        
        // DEDUPLICATION: Group by action+SI combination and keep only the BEST row per group
        // Priority: saved row (with statuscode) > unsaved row
        const uniqueRows = new Map();
        rowsWithActionAndSI.forEach(r => {
          const key = `${r.actionCode}|${r.successIndicatorCode}`;
          const existing = uniqueRows.get(key);
          
          // Keep existing if it has statuscode, otherwise replace with current
          if (existing) {
            const existingHasStatus = existing.statuscode && existing.statuscode !== '';
            const currentHasStatus = r.statuscode && r.statuscode !== '';
            
            // If current has status and existing doesn't, replace (prefer saved rows)
            if (currentHasStatus && !existingHasStatus) {
              uniqueRows.set(key, r);
              // // // // console.log(`  Dedup: Replacing template for ${key} with saved row`);
            }
            // If both have status or both don't, keep the first one
          } else {
            uniqueRows.set(key, r);
          }
        });
        
        const allRowsForObj = Array.from(uniqueRows.values());
        
        // // // // console.log(`\n📋 Unique rows with Action+SI (after deduplication): ${allRowsForObj.length}`);
        allRowsForObj.forEach((r, idx) => {
          const hasTarget = r.targetValue !== null && r.targetValue !== '' && r.targetValue !== undefined;
          const hasStatus = r.statuscode && r.statuscode !== '';
          // // // // console.log(`  [${idx + 1}] Action: "${r.actionCode}" | SI: "${r.successIndicatorCode}" | Target: ${hasTarget ? '✅' : '❌'} | Status: "${r.statuscode}" | Editing: ${r.isEditing} | Complete: ${(hasTarget && hasStatus) ? '✅' : '❌'}`);
        });
        
        // If there are no rows started at all, objective is missing
        if (allRowsForObj.length === 0) {
          // // // // console.log(`❌ No rows started for this objective`);
          missingObjectives.push(`${obj.objectivecode} - ${obj.objectivedescription} (No entries saved)`);
          continue;
        }
        
        // Check that ALL started rows are COMPLETELY saved (have targetValue + statuscode)
        const allRowsComplete = allRowsForObj.every(r => {
          const hasTarget = r.targetValue !== null && r.targetValue !== '' && r.targetValue !== undefined;
          const hasStatus = r.statuscode && r.statuscode !== '';
          return hasTarget && hasStatus && !r.isEditing;
        });
        
        // If not all rows are complete, collect detailed information about incomplete rows
        if (!allRowsComplete) {
          const incompleteRowsForObj = allRowsForObj.filter(r => {
            const hasTarget = r.targetValue !== null && r.targetValue !== '' && r.targetValue !== undefined;
            const hasStatus = r.statuscode && r.statuscode !== '';
            return !hasTarget || !hasStatus || r.isEditing;
          });
          // // // // console.log(`\n❌ INCOMPLETE ROWS: ${incompleteRowsForObj.length}`);
          
          // Build detail rows for table
          const rowDetails = incompleteRowsForObj.map((r, idx) => {
            const hasTarget = r.targetValue !== null && r.targetValue !== '' && r.targetValue !== undefined;
            const hasStatus = r.statuscode && r.statuscode !== '';
            const reasons = [];
            if (!hasTarget) reasons.push('No target value');
            if (!hasStatus) reasons.push('Not saved to backend');
            if (r.isEditing) reasons.push('In edit mode');
            // // // // console.log(`  [${idx + 1}] "${r.actionCode}" | "${r.successIndicatorCode}" | Reasons: ${reasons.join(', ')}`);
            
            return {
              objective: obj.objectivecode,
              objectiveDesc: obj.objectivedescription,
              action: r.actionCode || '(empty)',
              si: r.successIndicatorCode || '(empty)',
              missing: reasons.join(', ')
            };
          });
          
          incompleteObjectives.push({
            objective: obj.objectivecode,
            description: obj.objectivedescription,
            totalIncomplete: incompleteRowsForObj.length,
            totalRows: allRowsForObj.length,
            rows: rowDetails
          });
        } else {
          // // // // console.log(`✅ ALL ${allRowsForObj.length} rows are complete and saved`);
        }
        // // // // console.log(`${'='.repeat(80)}\n`);
      }
    }

    // Show validation errors if any mandatory objectives have issues
    if (missingObjectives.length > 0) {
      const errorList = missingObjectives.map((obj, idx) => `${idx + 1}. ${obj}`).join('\n');
      showAlert(`Missing entries for mandatory objective(s):\n\n${errorList}`, 'error', 'Validation Failed');
      return;
    }
    
    // Show validation errors if any mandatory objectives have unsaved rows
    if (incompleteObjectives.length > 0) {
      // Build HTML table for better readability
      let tableHtml = `
        <div style="text-align: left; max-height: 400px; overflow-y: auto;">
          <h4 style="color: #dc3545; margin-bottom: 15px;">Incomplete Entries Found</h4>
          <p style="margin-bottom: 15px; color: #666;">Please save or delete all unsaved rows for the following mandatory objective(s):</p>
      `;
      
      incompleteObjectives.forEach(objDetail => {
        tableHtml += `
          <div style="margin-bottom: 20px; padding: 12px; background: #f8f9fa; border-left: 4px solid #dc3545; border-radius: 4px;">
            <h5 style="margin: 0 0 10px 0; color: #333;">
              ${objDetail.objective} - ${objDetail.description}
            </h5>
            <p style="margin: 0 0 10px 0; font-size: 12px; color: #666;">
              ${objDetail.totalIncomplete} of ${objDetail.totalRows} rows incomplete
            </p>
           
          </div>
        `;
      });
      
      tableHtml += `
          </div>
      `;
      
      Swal.fire({
        title: 'Incomplete Entries',
        html: tableHtml,
        icon: 'error',
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'OK',
        width: '700px',
        padding: '1.5rem',
        customClass: {
          popup: 'compact-swal-popup',
          title: 'compact-swal-title',
          confirmButton: 'compact-swal-button'
        }
      });
      return;
    }

    // Step 5: Validate total weight threshold before submission
    // Check if total weights for all saved rows meet the minimum required
    // IMPORTANT: Only include rows with valid target values (> 0 for all types including D01)
    const allSavedRows = rows.filter(r => {
      if (!r.isSaved || !r.statuscode) return false;
      
      // Convert to number for comparison - works for both date strings and numeric values
      const numValue = typeof r.targetValue === 'number' 
        ? r.targetValue 
        : parseFloat(r.targetValue || '0');
      
      // Exclude rows where target value is 0 or empty - applies to ALL types
      if (r.selectedWeightType === 'D01') {
        const dateVal = String(r.targetValue || '').trim();
        const isZeroValue = dateVal === '0' || numValue === 0;
        const isIncluded = dateVal.length > 0 && !isZeroValue && !isNaN(numValue) && numValue > 0;
        // console.log(`   [SUBMIT] Row ${r.id}: Type D01, TargetVal="${r.targetValue}", NumVal=${numValue}, IsZero=${isZeroValue}, Include=${isIncluded}`);
        return isIncluded;
      }
      
      const isIncluded = numValue > 0 && !isNaN(numValue);
      // console.log(`   [SUBMIT] Row ${r.id}: TargetVal=${r.targetValue}, NumVal=${numValue}, Include=${isIncluded}`);
      return isIncluded;
    });
    
    const totalWeightForSubmission = allSavedRows.reduce((sum, row) => {
      // Include weights only from rows with valid target values
      const weight = row.weightperunitofactivity || row.weightValue?.value || 0;
      return sum + parseFloat(weight || 0);
    }, 0);

    // // console.log(`\n📊 [WEIGHT CHECK] Total weight for submission: ${totalWeightForSubmission}`);
    // // console.log(`   Minimum required: ${minimumWeightThreshold || 0}`);
    // // console.log(`   Total saved rows: ${allSavedRows.length}`);
    
    if (minimumWeightThreshold && parseFloat(minimumWeightThreshold) > 0) {
      if (totalWeightForSubmission < parseFloat(minimumWeightThreshold)) {
        const message = `Total Sum of Weights (${totalWeightForSubmission}) is less than the minimum required (${minimumWeightThreshold}).\n\nPlease add more entries or update weights.`;
        showAlert(message, 'warning', '⚠️ Insufficient Total Weight');
        // // console.log(`❌ [WEIGHT CHECK] FAILED - Weight validation error`);
        return;
      }
      // // console.log(`✅ [WEIGHT CHECK] PASSED - Weight validation successful`);
    }

    // Step 6: All validations passed - show confirmation
    // Count rows with statuscode (T01 and above are saved/submitted rows)
    const totalSaved = rows.filter(r => r.statuscode && r.statuscode !== '').length;
    const totalMandatory = applicableObjectives.filter(obj => obj.mandatory === 'Yes' || obj.mandatory === 'HQ').length;
    const totalOptional = applicableObjectives.length - totalMandatory;
    
    // const summaryMessage = `Total Entries: ${totalSaved}\nTotal Weight: ${totalWeightForSubmission.toFixed(2)}\nMinimum Required: ${minimumWeightThreshold || 0}\nMandatory Objectives: ${totalMandatory} ✓\nOptional Objectives: ${totalOptional}\nFinancial Year: ${selectedFY}\nCentre: ${centrecode}`;
const summaryMessage = `Total Entries: ${totalSaved}\nTotal Weight: ${totalWeightForSubmission.toFixed(2)}\nMandatory Objectives: ${totalMandatory} ✓\nOptional Objectives: ${totalOptional}\nFinancial Year: ${selectedFY}\nCentre: ${centrecode}`;

    showConfirmAlert(
      'Submit All Data?',
      `All mandatory objectives are complete!\nThis will lock the form from further editing.`
    ).then((result) => {
      if (result.isConfirmed) {
        // Step 7: Call backend API to submit all records
        submitAllData();
      }
    });
  };

  // Validate and approve all data (Approver role only)
  const validateAndApproveAllData = async () => {
    // Count approval statuses
    const approved = rows.filter(r => r.approvalStatus === 'APPROVED').length;
    const rejected = rows.filter(r => r.approvalStatus === 'REJECTED').length;
    const pending = rows.filter(r => r.approvalStatus === 'PENDING').length;

    // If there are rejected entries, show warning
    if (rejected > 0) {
      const warningMsg = `You have ${rejected} rejected entry(ies).\n\nApproved: ${approved}\nRejected: ${rejected}\nPending: ${pending}\n\nDo you want to approve with these rejected cases?`;
      
      showConfirmAlert(
        'Approve All with Rejected Cases?',
        warningMsg
      ).then((result) => {
        if (result.isConfirmed) {
          approveAllToBackend();
        }
      });
    } else if (pending > 0) {
      showAlert(`You have ${pending} pending entry(ies). Please approve or reject them first.`, 'warning', 'Pending Entries');
    } else {
      // All approved
      const summaryMessage = `Total Entries Approved: ${approved}\nFinancial Year: ${selectedFY}\nCentre: ${centrecode}`;
      
      showConfirmAlert(
        'Approve All Data?',
        `All entries are ready for approval!\n\n${summaryMessage}`
      ).then((result) => {
        if (result.isConfirmed) {
          approveAllToBackend();
        }
      });
    }
  };

  // Approve all to backend
  const approveAllToBackend = async () => {
    try {
      setLoading(true);
      const fyYear = selectedFY;
      const approved = rows.filter(r => r.approvalStatus === 'APPROVED' || r.approvalStatus === 'PENDING').length;

      const payload = {
        financialyear: fyYear,
        centrecode: centrecode,
        approvedbatchcount: approved,
        approvedbybatchby: userid,
        approvedat: new Date().toISOString(),
        rowdata: rows.filter(r => r.isSaved).map(r => ({
          objectivecode: r.objectCode,
          actioncode: r.actionCode,
          successindicatorcode: r.successIndicatorCode,
          approvalstatus: r.approvalStatus,
          remarksofcentres: r.remarksofcentres
        }))
      };

      const response = await fetch(API_ENDPOINTS.TARGETS_APPROVE_ALL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        let errorMessage = 'Failed to approve all entries';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        throw new Error(errorMessage);
      }

      showAlert(`All entries approved successfully! ${approved} entries were processed.`, 'success', 'Success');
      // Lock the form
      setIsFormSubmitted(true);
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to submit data to backend
  const submitAllData = async () => {
    try {
      setLoading(true);
      // // // // console.log(`📤 Calling /submitall API for FY: ${selectedFY}, Centre: ${centrecode}`);
      
      const response = await fetch(`${API_ENDPOINTS.TARGETS_SUBMIT_ALL}?financialyear=${selectedFY}&centrecode=${centrecode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit all records';
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMessage = errorText;
        }
        throw new Error(errorMessage);
      }

      const result = await response.text();
      // // console.log('✅ API Response:', result);

      // Step 7: Reload fresh rows from backend to get T02 status
      // // console.log(`🔄 Reloading rows from backend after submission...`);
      
      // Get current stage for the refresh call
      let currentStageForRefresh = null;
      if (operation && operation.startsWith('STAGE_')) {
        const stageIndex = parseInt(operation.replace('STAGE_', ''));
        currentStageForRefresh = stages[stageIndex] || null;
      }
      
      const refreshResult = await fetchSavedRowsForCentre(centrecode, selectedFY, currentStageForRefresh);
      const freshSavedRows = refreshResult.savedRows;
      
      // Update rows with fresh data (includes T02 status from backend)
      setRows(prev => {
        const savedByKey = new Map();
        freshSavedRows.forEach(r => {
          const key = `${r.objectCode}_${r.actionCode}_${r.successIndicatorCode}`;
          savedByKey.set(key, r);
        });
        
        // Merge fresh saved rows with any template rows
        const templateRows = prev.filter(r => !r.isSaved);
        const merged = [...freshSavedRows, ...templateRows];
        // // console.log(`📦 [POST-SUBMIT] Merged ${freshSavedRows.length} saved rows + ${templateRows.length} templates`);
        return merged;
      });
      
      // Auto-expand objectives with T02 status rows
      const t02Rows = freshSavedRows.filter(r => r.statuscode === 'T02');
      if (t02Rows.length > 0) {
        const t02Objectives = [...new Set(t02Rows.map(r => r.objectCode))];
        setExpandedObjectives(prev => {
          const updated = { ...prev };
          t02Objectives.forEach(objCode => {
            updated[objCode] = true;  // Auto-expand submitted objectives
          });
          return updated;
        });
        // // console.log(`📂 Auto-expanded ${t02Objectives.length} objectives with submitted rows: ${t02Objectives.join(', ')}`);
      }
      
      // Only set isFormSubmitted if ANY row has T02 status
      const hasT02 = freshSavedRows.some(r => r.statuscode === 'T02');
      if (hasT02) {
        setIsFormSubmitted(true);
        // // console.log(`🔒 Form locked - T02 status detected in ${t02Rows.length} rows`);
      }

      // Show success message with submission count
      showAlert(`${result} - All entries are now frozen and cannot be edited`, 'success', 'Submitted');
      // // console.log(`✅ All entries submitted and frozen successfully`);
    } catch (err) {
      showAlert(getUserReadableMessage(err.message), 'error', 'Error');
      console.error('Submission error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Check if a row is empty (not filled in)
  const isRowEmpty = (row) => {
    return (!row.actionCode || row.actionCode.trim() === '') &&
           (!row.successIndicatorCode || row.successIndicatorCode.trim() === '') &&
           (!row.excellent || row.excellent.toString().trim() === '');
  };

  // Check if objective has T02/T03/T04 entries AND has empty entries (optional/non-compulsory ONLY)
  const shouldObjectiveBeCollapsed = (objectCode) => {
    const objective = objectives.find(obj => obj.objectivecode === objectCode);
    const objRows = rows.filter(r => r.objectCode === objectCode);
    
    // Special case: Always expand objectives 001A to 007A to show submitted records
    if (objectCode >= '001A' && objectCode <= '007A') {
      return false; // Never collapse 001A-007A
    }
    
    // Only apply collapse logic to NON-MANDATORY objectives
    if (objective && objective.mandatory === 'Yes') {
      return false; // Don't collapse mandatory objectives
    }
    
    // Check if any row has T02 (Submitted), T03 (Resubmitted), or T04 (Approved)
    const hasLockedStatus = objRows.some(r => r.statuscode === 'T02' || r.statuscode === 'T03' || r.statuscode === 'T04');
    
    // Check if any row is empty
    const hasEmptyRows = objRows.some(r => isRowEmpty(r));
    
    // If has locked status AND has empty rows, collapse them (only for non-mandatory)
    return hasLockedStatus && hasEmptyRows;
  };

  // Check if objective expansion should be disabled (for non-mandatory empty rows)
  const isObjectiveExpandDisabled = (objectCode) => {
    const objective = objectives.find(obj => obj.objectivecode === objectCode);
    const objRows = rows.filter(r => r.objectCode === objectCode);
    
    // Special case: Never disable objectives 001A to 007A - always allow full expansion
    if (objectCode >= '001A' && objectCode <= '007A') {
      return false; // Always allow expanding 001A-007A
    }
    
    // Only apply disable logic to NON-MANDATORY objectives
    if (objective && objective.mandatory === 'Yes') {
      return false; // Don't disable mandatory objectives
    }
    
    // Check if any row has T02 (Submitted), T03 (Resubmitted), or T04 (Approved)
    const hasLockedStatus = objRows.some(r => r.statuscode === 'T02' || r.statuscode === 'T03' || r.statuscode === 'T04');
    
    // Check if any row is empty
    const hasEmptyRows = objRows.some(r => isRowEmpty(r));
    
    // Disable expand only if non-mandatory, has locked status, AND has empty rows
    return hasLockedStatus && hasEmptyRows;
  };

  return (
    <div className="container-fluid" style={{backgroundColor: '#f5f7fa', minHeight: '100vh', paddingTop: '0.5rem', paddingBottom: '2rem'}}>
  

      {/* ===== ERROR & LOADING MESSAGES ===== */}
      {error && (
        <div className="alert alert-danger alert-dismissible fade show" style={{borderRadius: '8px', borderLeft: '4px solid #dc3545'}}>
          <AlertCircle size={18} className="me-2" style={{display: 'inline-block'}} />
          <strong>Error:</strong> {error}
        </div>
      )}
      {loading && (
        <div className="alert alert-info" style={{borderRadius: '8px', borderLeft: '4px solid #0066cc'}}>
          <Loader size={16} className="me-2 spinner-border spinner-border-sm" style={{display: 'inline-block'}} />
          Loading data...
        </div>
      )}

      {/* ===== COMPACT CONTROLS SECTION ===== */}
   <div className="row g-2 mb-3 mt-0 gy-2">
  {/* 1. Operation Type - Compact, responsive */}
<div className="col-12 col-md-12 col-xl-4">
        <div className="card shadow-sm border border-primary rounded-2 h-100">
      <div className="card-body p-2">
        <label className="form-label fw-bold mb-2" style={{fontSize: '0.85rem'}}>Operation</label>
        {loadingStages ? (
          <div className="text-center py-3">
            <Loader size={18} className="spinner-border spinner-border-sm text-primary" style={{display: 'inline-block'}} />
            <small className="d-block text-muted mt-2">Loading stages...</small>
          </div>
        ) : stages && stages.length > 0 ? (
          <div className="btn-group w-100 flex-wrap" role="group" style={{gap: '0.25rem'}}>
            {stages.map((stage, index) => {
              const isActive = isStageActive(stage.fromdate, stage.todate);
              const operationValue = `STAGE_${index}`;
              const operationLabel = stage.stagesdescription || `Stage ${stage.stagesid}`;
              const fyLabel = stage.financialyear || 'N/A';
              
              return (
                <React.Fragment key={stage.stagesid}>
                  <input 
                    type="radio" 
                    className="btn-check" 
                    name="operation" 
                    id={`operation_${stage.stagesid}`}
                    value={operationValue}
                    checked={operation === operationValue}
                    onChange={(e) => {
                      setOperation(e.target.value);
                      setSelectedFY(fyLabel);
                    }}
                    disabled={!isActive}
                    title={!isActive ? `❌ Inactive - Valid from ${stage.fromdate}${stage.todate ? ` to ${stage.todate}` : ''}` : `✅ Active - ${stage.fromdate}${stage.todate ? ` to ${stage.todate}` : ''}`}
                  />
                  <label 
                    className={`btn btn-sm fw-semibold d-flex align-items-center justify-content-center gap-1 ${isActive ? 'btn-outline-primary' : 'btn-outline-secondary opacity-50'}`}
                    htmlFor={`operation_${stage.stagesid}`}
                    style={{
                      cursor: isActive ? 'pointer' : 'not-allowed',
                      opacity: isActive ? 1 : 0.6,
                      fontSize: '0.85rem',
                      padding: '0.35rem 0.5rem',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      minWidth: 0,
                      flex: '1 1 auto'
                    }}
                    title={operationLabel}
                  >
                    <span className="text-truncate" style={{ fontSize: '0.9rem', minWidth: 0 }}>{operationLabel}</span>
                    <span className={`badge ms-1 ${isActive ? 'bg-primary' : 'bg-secondary'}`} style={{ fontSize: '0.85rem', padding: '0.2rem 0.4rem' }}>{fyLabel}</span>
                  </label>
                </React.Fragment>
              );
            })}
          </div>
        ) : (
          <div className="alert alert-warning py-2 px-2 mb-0" style={{fontSize: '0.9rem'}}>
            <AlertTriangle size={14} className="me-1" style={{display: 'inline-block'}} />
            No stages available
          </div>
        )}
      </div>
    </div>
  </div>

  {/* 2. Centre Selection - Larger width */}
  <div className="col-12 col-md-6 col-xl-3">
    <div className="card shadow-sm border border-primary rounded-2 h-100">
      <div className="card-body p-2">
        <label className="form-label fw-bold mb-2" style={{ color: (!centrecode || centrecode.trim() === '') ? '#dc3545' : '#495057' }}>
           Centre
          {(!centrecode || centrecode.trim() === '') && <span className="badge bg-danger ms-1 fs-8">REQ</span>}
        </label>
        
        {(String(assignedCentre).toUpperCase() === 'ALL' || Array.isArray(assignedCentre)) ? (
          <select
            className={`form-select form-select-sm ${(!centrecode || centrecode.trim() === '') ? 'is-invalid border-danger border-2' : ''}`}
            value={centrecode}
            onChange={(e) => {
              const selectedCentre = e.target.value;
              if (!selectedCentre || selectedCentre.trim() === '') {
                setTooltipError({ rowId: null, field: 'centrecode', message: '⚠️ Please select a centre' });
                setCentrecode('');
                return;
              }
              setTooltipError(null);
              setCentrecode(selectedCentre);
            }}
            style={{ 
                backgroundColor: (!centrecode || centrecode.trim() === '') ? '#fff5f5' : '#fff'
            }}
          >
            <option value="">SELECT...</option>
            {/* If assignedCentre is "All" (string or array containing "All"), show all centres */}
            {String(assignedCentre).toUpperCase() === 'ALL' || (Array.isArray(assignedCentre) && assignedCentre.some(c => String(c).toUpperCase() === 'ALL'))
              ? centres.map(c => (
                  <option key={c.centrecode} value={c.centrecode}>
                    {c.centreshortname} - {c.centrelongname}
                  </option>
                ))
              : Array.isArray(assignedCentre)
                ? centres
                    .filter(c => assignedCentre.includes(c.centrecode))
                    .map(c => (
                      <option key={c.centrecode} value={c.centrecode}>
                        {c.centreshortname} - {c.centrelongname}
                      </option>
                    ))
                : centres.map(c => (
                    <option key={c.centrecode} value={c.centrecode}>
                      {c.centreshortname} - {c.centrelongname}
                    </option>
                  ))
            }
          </select>
        ) : (
          <div className="p-2 rounded-2" style={{ backgroundColor: '#d4edda', color: '#155724', border: '1px solid #c3e6cb' }}>
            ✅ {centrecode}
          </div>
        )}
      </div>
    </div>
  </div>

  {/* 3. Data Status - Compact badge display */}
<div className="col-12 col-md-6 col-xl-2">
      <div className="card shadow-sm border border-primary rounded-2 h-100" style={{ background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f7ff 100%)' }}>
      <div className="card-body p-2">
        <label className="form-label fw-bold mb-2" style={{ color: '#0066cc' }}>
          📊 Status
        </label>
        <div className="d-flex gap-2 flex-wrap">
          {userRole === 'APR' ? (
            // APR users see Approved/Rejected counts
            <>
              <span className="badge fs-7" style={{backgroundColor: '#28a745', color: 'white', padding: '0.35rem 0.65rem', fontSize: '0.875rem', fontWeight: '600'}}>
                ✅ {rows.filter(r => r.statuscode === 'T04' || r.statuscode === 'T07').length} Approved
              </span>
              <span className="badge fs-7" style={{backgroundColor: '#dc3545', color: 'white', padding: '0.35rem 0.65rem', fontSize: '0.875rem', fontWeight: '600'}}>
                ⚠️ {rows.filter(r => r.statuscode === 'T03').length} Rejected
              </span>
            </>
          ) : (
            // EMP/USR users see Saved/Resubmit options
            <>
              <span className="badge bg-primary fs-7">📝 {rows.filter(r => r.isSaved && (r.statuscode === 'T01' || !r.statuscode)).length} Saved</span>
              <button 
                className="badge fs-7" 
                style={{ backgroundColor: '#ffc107', color: '#333', border: 'none', cursor: 'pointer', padding: '0.35rem 0.65rem', fontSize: '0.875rem', fontWeight: '600', transition: 'all 0.2s ease', borderRadius: '0.25rem'}}
                onMouseEnter={(e) => {e.style.backgroundColor = '#ffb300'; e.style.transform = 'scale(1.05)';}}
                onMouseLeave={(e) => {e.style.backgroundColor = '#ffc107'; e.style.transform = 'scale(1)';}}
                onClick={() => {
                  const rejectedRows = rows.filter(r => r.statuscode === 'T03');
                  if (rejectedRows.length > 0) {
                    const firstRejectedId = rejectedRows[0].id;
                    const rowElement = document.querySelector(`[data-row-id="${firstRejectedId}"]`);
                    if (rowElement) {
                      rowElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      rowElement.style.boxShadow = '0 0 15px rgba(220, 53, 69, 0.6)';
                      setTimeout(() => {rowElement.style.boxShadow = 'none';}, 2000);
                    }
                  }
                }}
                title="Click to go to first rejected row for resubmission"
              >
                🔄 {rows.filter(r => r.statuscode === 'T03').length} Resubmit
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  </div>

 {/* 4. Action Buttons Column - Right aligned on desktop */}
<div className="col-12 col-xl-3">
  <div className="d-flex flex-column gap-2 h-100 justify-content-center">
    {/* Check if APR has no data to disable all buttons */}
    {(() => {
      const hasNoPendingApprovalData = userRole === 'APR' && rows.filter(r => r.isSaved && (r.statuscode === 'T02' || r.statuscode === 'T03' || r.statuscode === 'T04')).length === 0;
      
      return (
        <>
          {/* APR ROLE: Approve All/Reject All buttons */}
          {userRole === 'APR' ? (
            <div className="d-flex gap-2 w-100">
              <button
                className="btn btn-success btn-sm fw-bold flex-grow-1"
                onClick={() => {
                  Swal.fire({
                    title: 'Approve All?',
                    text: 'This will approve all targets for this centre and financial year.',
                    icon: 'question',
                    showCancelButton: true,
                    confirmButtonColor: '#28a745',
                    cancelButtonColor: '#6c757d',
                    confirmButtonText: 'Yes, Approve',
                    cancelButtonText: 'Cancel'
                  }).then((result) => {
                    if (result.isConfirmed) {
                      approveAllTargets();
                    }
                  });
                }}
                disabled={loading || approveRejectDone || hasNoPendingApprovalData}
                title={hasNoPendingApprovalData ? 'No data available for approval' : approveRejectDone ? 'Action already completed' : 'Approve all targets'}
                style={{ fontSize: '0.75rem', padding: '0.5rem', opacity: (approveRejectDone || hasNoPendingApprovalData) ? 0.6 : 1 }}
              >
                ✅ Approve All
              </button>
              <button
                className="btn btn-danger btn-sm fw-bold flex-grow-1"
                onClick={() => {
                  Swal.fire({
                    title: 'Reject All?',
                    text: 'This will reject all targets for this centre and financial year.',
                    icon: 'question',
                    showCancelButton: true,
                    confirmButtonColor: '#dc3545',
                    cancelButtonColor: '#6c757d',
                    confirmButtonText: 'Yes, Reject',
                    cancelButtonText: 'Cancel'
                  }).then((result) => {
                    if (result.isConfirmed) {
                      rejectAllTargets();
                    }
                  });
                }}
                disabled={loading || approveRejectDone || hasNoPendingApprovalData}
                title={hasNoPendingApprovalData ? 'No data available for approval' : approveRejectDone ? 'Action already completed' : 'Reject all targets'}
                style={{ fontSize: '0.75rem', padding: '0.5rem', opacity: (approveRejectDone || hasNoPendingApprovalData) ? 0.6 : 1 }}
              >
                ❌ Reject All
              </button>
            </div>
          ) : (
            // Non-APR ROLE: Submit button that changes based on status
            <button
              className="btn btn-primary btn-sm fw-bold w-100 py-2"
              onClick={() => validateAndSubmitAllData()}
              disabled={!centrecode || centrecode.trim() === '' || loading || isFormSubmitted || rows.some(r => r.statuscode === 'T04')}
              style={{ fontSize: '0.8rem' }}
            >
              {(() => {
                // Check if any rows are Approved (T04)
                if (rows.some(r => r.statuscode === 'T04')) {
                  return '✅ Approved';
                }
                // Check if form is submitted (T02 status)
                if (isFormSubmitted) {
                  return '✅ Submitted';
                }
                // Check if loading
                if (loading) {
                  return '⏳ Loading...';
                }
                // Default state
                return '📤 Submit';
              })()}
            </button>
          )}

          {/* Export Row */}
          <div className="d-flex gap-2 w-100">
            
            {/* Excel Button */}
            <button
              className="btn btn-success btn-sm fw-bold flex-grow-1 d-flex align-items-center justify-content-center gap-1"
              onClick={() => exportToExcel()}
              disabled={isPDFGenerating || (userRole === 'APR' && hasNoPendingApprovalData)}
              style={{ fontSize: '0.75rem', minWidth: '70px', opacity: (userRole === 'APR' && hasNoPendingApprovalData) ? 0.6 : 1 }}
              title={(userRole === 'APR' && hasNoPendingApprovalData) ? 'No data available to export' : 'Export to Excel'}
            >
              <FileSpreadsheet size={14} />
              <span>Excel</span>
            </button>
            
            {/* PDF Button */}
            <button
              className="btn btn-sm fw-bold flex-grow-1 d-flex align-items-center justify-content-center gap-1"
              onClick={() => exportToPDF()}
              disabled={isPDFGenerating || (userRole === 'APR' && hasNoPendingApprovalData)}
              style={{
                backgroundColor: 'rgb(123, 123, 121)',
                color: 'white',
                opacity: (isPDFGenerating || (userRole === 'APR' && hasNoPendingApprovalData)) ? 0.8 : 1,
                border: 'none',
                fontSize: '0.75rem',
                minWidth: '90px',
                whiteSpace: 'nowrap',
                overflow: 'hidden'
              }}
              title={(userRole === 'APR' && hasNoPendingApprovalData) ? 'No data available to export' : 'Export to PDF'}
            >
              {isPDFGenerating ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" style={{ width: '12px', height: '12px' }}></span>
                  <span style={{ fontSize: '0.65rem' }}>Wait...</span>
                </>
              ) : (
                <>
                  <span>📄</span>
                  <span>PDF</span>
                </>
              )}
            </button>
          </div>
        </>
      );
    })()}
  </div>
</div>
</div>
      {/* ===== DATA ENTRY TABLE - ONLY SHOW IF TARGET SETTING IS ENABLED ===== */}
      {(() => {
        // Get current selected stage from operation state
        const stageIndex = operation.replace('STAGE_', '');
        const currentStage = stages[parseInt(stageIndex)];
        
        // Check if current stage is enabled (within date range)
        const isStageEnabled = currentStage ? isStageActive(currentStage.fromdate, currentStage.todate) : false;
        
        // Check if current stage is target setting (STG1 or contains 'target')
        const isTargetSettingStage = currentStage && (
          currentStage.stagesid === 'STG1' || 
          currentStage.stagesdescription?.toLowerCase().includes('target')
        );
        
        // If stage is not enabled or not target setting, show "Not Available"
        if (!isStageEnabled || !isTargetSettingStage) {
          return (
            <div className="card border-0 shadow-lg mb-4 rounded-3" style={{background: 'linear-gradient(135deg, rgb(13, 110, 253))', marginTop: '0.5rem', overflow: 'hidden'}}>
              <div className="card-header border-0" style={{background: 'linear-gradient(135deg, rgb(13, 110, 253))', color: 'white', height: '86px', display: 'flex', alignItems: 'center'}}>
                <h5 className="mb-0">📊 Target Settings Management</h5>
              </div>
              <div className="card-body" style={{padding: '3rem 2rem', textAlign: 'center'}}>
                <div style={{fontSize: '4rem', marginBottom: '1rem', opacity: 0.8}}>🔒</div>
                <h4 style={{color: '#dc3545', marginBottom: '0.5rem', fontWeight: '600'}}>Not Available</h4>
                <p style={{color: '#666', fontSize: '1rem', marginBottom: '1rem'}}>
                  {!isStageEnabled ? (
                    <>
                      <strong>This stage is currently disabled.</strong>
                      <br />
                      <small>Valid from: {currentStage?.fromdate}{currentStage?.todate ? ` to ${currentStage?.todate}` : ''}</small>
                    </>
                  ) : (
                    <strong>Achievement of Targets feature is coming soon.</strong>
                  )}
                </p>
              </div>
            </div>
          );
        }
        
        // If all conditions pass, show the full Target Settings Management section
        return null; // Will continue with existing table rendering below
      })()}
      
      {(() => {
        const stageIndex = operation.replace('STAGE_', '');
        const currentStage = stages[parseInt(stageIndex)];
        const isStageEnabled = currentStage ? isStageActive(currentStage.fromdate, currentStage.todate) : false;
        const isTargetSettingStage = currentStage && (
          currentStage.stagesid === 'STG1' || 
          currentStage.stagesdescription?.toLowerCase().includes('target')
        );
        
        if (!isStageEnabled || !isTargetSettingStage) return null;
        
        // ===== CENTRE SELECTION CHECK: Show "Please select centre" message if no centre selected =====
        if (!centrecode || centrecode.trim() === '') {
          return (
            <div className="card border-0 shadow-lg mb-4 rounded-3" style={{background: 'linear-gradient(135deg, rgb(13, 110, 253))', marginTop: '0.5rem', overflow: 'hidden'}}>
              <div className="card-header border-0" style={{background: 'linear-gradient(135deg, rgb(13, 110, 253))', color: 'white', height: '86px', display: 'flex', alignItems: 'center'}}>
                <h5 className="mb-0">📊 Target Settings Management</h5>
              </div>
              <div className="card-body" style={{padding: '4rem 2rem', textAlign: 'center', backgroundColor: '#f5f7ff'}}>
                <div style={{fontSize: '3rem', marginBottom: '1.2rem', opacity: 0.9}}>📋</div>
                <h4 style={{color: '#0066cc', marginBottom: '0.8rem', fontWeight: '700', fontSize: '1.4rem'}}>Please Select a Centre First</h4>
                <p style={{color: '#666', marginBottom: '1rem', fontSize: '1rem'}}>
                  <strong>To proceed with Target Settings, please select a centre from the dropdown above.</strong>
                </p>
                <p style={{color: '#999', fontSize: '0.95rem', marginBottom: '0'}}>
                  Once a centre is selected, the data entry form will become available for managing target settings.
                </p>
              </div>
            </div>
          );
        }
        
        return (
          <div className="card border-0 shadow-lg mb-4 rounded-3" style={{background: 'linear-gradient(135deg, rgb(13, 110, 253))', marginTop: '0.5rem', overflow: 'hidden'}}>
            <div className="card-header border-0" style={{background: 'linear-gradient(135deg, rgb(13, 110, 253))', color: 'white',height: '86px'}}>
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div>
                  <h5 className="mb-0">📊 Target Settings Management</h5>
                </div>
            {minimumWeightThreshold !== null && centrecode && (
              <div className="d-flex gap-3 align-items-center flex-wrap">
                {/* Min. Sum of Weights
                <div className="px-3 py-2 rounded-2" style={{
                  backgroundColor: 'rgba(183, 159, 65, 0.2)',
                  backdropFilter: 'blur(10px)',
                  textAlign: 'center'
                }}>
                  <small style={{opacity: '0.9', display: 'block', marginBottom: '0.4rem'}}>
                    Min. Sum of Weights
                  </small>
                  <strong className="fs-5">
                    {minimumWeightThreshold}
                  </strong>
                </div> */}

                {/* Total Weights (Saved) */}
                <div className="px-3 py-2 rounded-2" style={{
                  backgroundColor: 'rgba(183, 159, 65, 0.2)',
                  backdropFilter: 'blur(10px)',
                  textAlign: 'center'
                }}>
                  <small style={{opacity: '0.9', display: 'block', marginBottom: '0.4rem'}}>
                    Total Weights (Saved)
                  </small>
                  <strong style={{fontSize: '1.3rem'}}>
                    {(() => {
                      const totalSavedWeights = rows
                        .filter(r => {
                          // Only include saved rows
                          if (!r.isSaved) return false;
                          
                          // IMPORTANT: EXCLUDE rows with target value = 0 or empty/null (applies to ALL types)
                          const numValue = typeof r.targetValue === 'number' 
                            ? r.targetValue 
                            : parseFloat(r.targetValue || '0');
                          
                          // For date types (D01), also check that it's not "0" string
                          if (r.selectedWeightType === 'D01') {
                            const dateVal = String(r.targetValue || '').trim();
                            const isZeroValue = dateVal === '0' || numValue === 0;
                            const isIncluded = dateVal.length > 0 && !isZeroValue && !isNaN(numValue) && numValue > 0;
                           // // console.log(`   [HEADER] Row ${r.id}: Type D01, TargetVal="${r.targetValue}", NumVal=${numValue}, IsZero=${isZeroValue}, Include=${isIncluded}`);
                            return isIncluded;
                          }
                          
                          // For numeric types, MUST be > 0 (exclude 0, null, undefined, empty)
                          const isIncluded = numValue > 0 && !isNaN(numValue);
                         // // console.log(`   [HEADER] Row ${r.id}: TargetVal=${r.targetValue}, NumVal=${numValue}, Include=${isIncluded}`);
                          return isIncluded;
                        })
                        .reduce((sum, r) => {
                          const weight = r.weightperunitofactivity || 0;
                          return sum + (typeof weight === 'number' ? weight : parseFloat(weight) || 0);
                        }, 0);
                      return totalSavedWeights.toFixed(2);
                    })()}
                  </strong>
                </div>

                {/* Approve/Reject moved to right button column - kept empty for layout */}
              </div>
            )}
          </div>
        </div>

        <div className="card-body p-0">
          {noRecordsFoundForStage ? (
            <div className="alert alert-warning text-center py-5" style={{borderRadius: '8px', backgroundColor: '#fff3cd', borderColor: '#ffc107', color: '#856404'}}>
              <h5 style={{fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '0.5rem'}}>⚠️ No Records Found!</h5>
              <p style={{marginBottom: '0.5rem', fontSize: '1rem'}}>
                <strong>This stage requires existing records from the previous stage.</strong>
              </p>
              <p style={{marginBottom: '0', fontSize: '0.95rem', opacity: '0.9'}}>
                Please complete the target setting stage first, then return to enter achievement data.
              </p>
            </div>
          ) : userRole === 'APR' && rows.filter(r => r.isSaved && (r.statuscode === 'T02' || r.statuscode === 'T03' || r.statuscode === 'T04')).length === 0 ? (
            <div className="alert alert-info text-center py-5" style={{borderRadius: '8px', backgroundColor: '#e7f3ff', borderColor: '#0066cc', color: '#0066cc'}}>
              <h5 style={{fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '0.5rem'}}>ℹ️ No targets pending for approval.</h5>
              {/* <p style={{marginBottom: '0.5rem', fontSize: '1rem'}}>
                <strong>No targets pending for approval.</strong>
              </p> */}
              {/* <p style={{marginBottom: '0', fontSize: '0.95rem', opacity: '0.9'}}>
                Only submitted (T02), resubmitted (T03), and approved (T04) targets are visible to approvers.
              </p> */}
            </div>
          ) : rows.length === 0 ? (
            <div className="alert alert-info text-center py-4">
              <h6>Loading objectives from API...</h6>
              <p className="mb-0">All objectives will appear as rows once loaded</p>
            </div>
          ) : (
            <div>
              {/* Add Entry buttons are now integrated into each row's action buttons */}

              <div className="table-responsive" style={{overflowX: 'auto', overflowY: 'auto', maxHeight: '600px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)'}}>
                <table className="table table-hover table-sm enhanced-table" style={{width: '100%', marginBottom: 0}}>
                  <thead className="sticky-table-header" style={{position: 'sticky', top: 0, zIndex: 200, boxShadow: '0 6px 15px rgba(0, 0, 0, 0.2)'}}>
                    <tr style={{
                      background: 'linear-gradient(135deg, #f0f4f8 0%, #e8ecf1 100%)',
                      borderBottom: '3px solid #0066cc',
                      boxShadow: '0 2px 6px rgba(0, 102, 204, 0.1)'
                    }}>
                      <th width="18%" className="text-center text-primary fw-bold" style={{fontSize: '0.8rem', padding: '0.75rem 0.5rem', letterSpacing: '0.5px'}}>📋 Action</th>
                      <th width="11%" className="text-center text-primary fw-bold" style={{fontSize: '0.8rem', padding: '0.75rem 0.5rem', letterSpacing: '0.5px'}}>🎯 Success Indicator</th>
                      <th width="6%" className="text-center text-primary fw-bold" style={{fontSize: '0.75rem', padding: '0.75rem 0.3rem', letterSpacing: '0.5px'}}>⚖️ Type</th>
                      <th width="6%" className="text-center text-primary fw-bold" style={{fontSize: '0.75rem', padding: '0.75rem 0.3rem', letterSpacing: '0.5px'}}>🎯 Target</th>
                      <th width="8%" className="text-center fw-bold" style={{fontSize: '0.75rem', padding: '0.5rem 0.3rem', letterSpacing: '0.5px', backgroundColor: '#e8f5e9', color: '#28a745'}}>⚖️ Weight</th>
                      <th width="8%" className="text-center fw-bold" style={{fontSize: '0.75rem', padding: '0.5rem 0.3rem', letterSpacing: '0.5px'}}>⭐ Excellent</th>
                      <th width="8%" className="text-center fw-bold" style={{fontSize: '0.75rem', padding: '0.5rem 0.3rem', letterSpacing: '0.5px'}}>📈 Very Good</th>
                      <th width="8%" className="text-center fw-bold" style={{fontSize: '0.75rem', padding: '0.5rem 0.3rem', letterSpacing: '0.5px'}}>✓ Good</th>
                      <th width="8%" className="text-center fw-bold" style={{fontSize: '0.75rem', padding: '0.5rem 0.3rem', letterSpacing: '0.5px'}}>⬇️ Fair</th>
                      <th width="8%" className="text-center fw-bold" style={{fontSize: '0.75rem', padding: '0.5rem 0.3rem', letterSpacing: '0.5px'}}>❌ Poor</th>
                      <th width="10%" className="text-center text-primary fw-bold" style={{fontSize: '0.8rem', padding: '0.75rem 0.4rem', backgroundColor: '#e6f4ff', letterSpacing: '0.5px'}}>⚙️ Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                   {getSortedObjectives(objectives)
                      .filter(obj => {
                        // Filter objectives based on HQ mandatory restriction
                        // If mandatory === 'HQ', only show for centre code 13 or centre short name HQ
                        if (obj.mandatory === 'HQ') {
                          const isHQCentre = centrecode === '13' || 
                            (centres.find(c => c.centrecode === centrecode)?.centreshortname === 'HQ');
                          return isHQCentre;
                        }
                        // Show all other objectives
                        return true;
                      })
                      .map(obj => {
                      // Filter rows for this objective and sort by actionCode, successIndicatorCode
                      let objEntries = getSortedRows(rows.filter(r => r.objectCode === obj.objectivecode));
                      
                      // For MULTI-ENTRY objectives (multipleentries = 'Yes'):
                      // If there are saved rows, exclude empty template rows
                      // Only keep 1 empty template per objective that has NO saved rows
                      // Keep ALL fresh editing rows created by "+" button
                      const isMultiEntry = obj.multipleentries === 'Yes';
                      if (isMultiEntry) {
                        const savedRows = objEntries.filter(r => r.isSaved);
                        const freshEditingRows = objEntries.filter(r => !r.isSaved && r.isEditing);  // Fresh rows from "+" button
                        const templateRows = objEntries.filter(r => !r.isSaved && !r.isEditing);     // Empty template rows
                        
                        if (savedRows.length > 0) {
                          // Has saved rows: keep saved + fresh editing rows, exclude empty templates
                          objEntries = [...savedRows, ...freshEditingRows];
                        } else if (freshEditingRows.length > 0) {
                          // No saved rows but has fresh editing rows: keep them all + optionally one template
                          objEntries = [...freshEditingRows, ...(templateRows.length > 0 ? [templateRows[0]] : [])];
                        } else if (templateRows.length > 1) {
                          // No saved or fresh rows but multiple templates: keep only first template
                          objEntries = [templateRows[0]];
                        }
                      }
                      
                      // For SINGLE-ENTRY objectives (multipleentries = 'No'):
                      // If there's already a saved row with same action + successindicator, don't show duplicates
                      const isSingleEntry = obj.multipleentries !== 'Yes';
                      if (isSingleEntry) {
                        const savedRows = objEntries.filter(r => r.isSaved);
                        if (savedRows.length > 0) {
                          // For single entry: keep ONLY the last saved row, hide template rows for this objective
                          // This ensures total weights show correctly for saved rows
                          objEntries = objEntries.filter(r => {
                            // Keep saved rows
                            if (r.isSaved) return true;
                            // For unsaved/template rows: exclude if there's a saved row
                            return !savedRows.some(saved => saved.actionCode === r.actionCode && saved.successIndicatorCode === r.successIndicatorCode);
                          });
                        }
                      }
                      
                      // If form is submitted (T02) or if we have approved rows (T04), show ONLY saved rows (no empty templates)
                      const hasApprovedRows = objEntries.some(r => r.statuscode === 'T04');
                      if (isFormSubmitted || hasApprovedRows) {
                        objEntries = objEntries.filter(r => r.isSaved);
                      }
                      
                      const defaultWeight = weights[obj.objectivecode];
                      const allowsMultiple = obj.multipleentries === 'Yes';
                      
                      // Check if this objective should be collapsed due to T02/T03/T04 entries
                      const shouldCollapse = shouldObjectiveBeCollapsed(obj.objectivecode);
                      const isExpandDisabled = isObjectiveExpandDisabled(obj.objectivecode);
                      
                      // Auto-collapse if it should be
                      if (shouldCollapse && expandedObjectives[obj.objectivecode]) {
                        setExpandedObjectives(prev => ({...prev, [obj.objectivecode]: false}));
                      }

                      return (
                        <React.Fragment key={`group_${obj.objectivecode}`}>
                          {/* Objective header row - COLLAPSIBLE */}
                          <tr 
                            className="table-info" 
                            style={{
                              background: isExpandDisabled 
                                ? 'linear-gradient(90deg, #f5f5f5 0%, #e8e8e8 100%)'
                                : 'linear-gradient(90deg, #e7f3ff 0%, #f0f8ff 100%)',
                              cursor: isExpandDisabled ? 'not-allowed' : 'pointer',
                              height: '45px',
                              borderLeft: isExpandDisabled ? '4px solid #999' : '4px solid #0066cc',
                              transition: 'all 0.3s ease',
                              opacity: isExpandDisabled ? 0.7 : 1
                            }}
                            onMouseEnter={(e) => {
                              if (!isExpandDisabled) {
                                e.currentTarget.style.background = 'linear-gradient(90deg, #d4e9ff 0%, #e3f2fd 100%)';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!isExpandDisabled) {
                                e.currentTarget.style.background = 'linear-gradient(90deg, #e7f3ff 0%, #f0f8ff 100%)';
                              }
                            }}
                            onClick={() => {
                              if (!isExpandDisabled) {
                                setExpandedObjectives(prev => ({...prev, [obj.objectivecode]: !prev[obj.objectivecode]}));
                              }
                            }}
                            title={isExpandDisabled ? '🔒 Already submitted/approved - Cannot expand optional entries' : ''}
                          >
                            <td colSpan={11}>
                              <div className="d-flex justify-content-between align-items-center py-2 px-3">
                                <div style={{display: 'flex', alignItems: 'center', flex: 1}}>
                                  <button 
                                    className="btn btn-sm btn-link p-0 me-2" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      if (!isExpandDisabled) {
                                        setExpandedObjectives(prev => ({...prev, [obj.objectivecode]: !prev[obj.objectivecode]}));
                                      }
                                    }}
                                    disabled={isExpandDisabled}
                                    style={{
                                      color: isExpandDisabled ? '#999' : '#0066cc', 
                                      textDecoration: 'none', 
                                      minWidth: '20px',
                                      cursor: isExpandDisabled ? 'not-allowed' : 'pointer',
                                      opacity: isExpandDisabled ? 0.5 : 1
                                    }}
                                    title={isExpandDisabled ? '🔒 Cannot expand - submitted/approved/resubmitted' : (expandedObjectives[obj.objectivecode] ? 'Collapse' : 'Expand')}
                                  >
                                    {expandedObjectives[obj.objectivecode] ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                  </button>
                                  <div>
                                    <h6 className="mb-1" style={{color: isExpandDisabled ? '#999' : '#0066cc', margin: 0}}>
                                      <strong>{obj.objectivecode}</strong> — <strong style={{fontWeight: '600'}}>{obj.objectivedescription}</strong>
                                    </h6>
                                    <div>
                                      {obj.mandatory === 'Yes' && <span className="badge bg-danger">MANDATORY</span>}
                                      {obj.mandatory === 'HQ' && centrecode === '13' && <span className="badge bg-danger">MANDATORY (HQ)</span>}
                                      {obj.mandatory === 'HQ' && centrecode !== '13' && <span className="badge bg-info">HQ ONLY</span>}
                                    </div>
                                  </div>
                                </div>
                                <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                                  <span className="badge" style={{
                                    fontSize: '0.85rem', 
                                    padding: '0.5rem 0.75rem',
                                    animation: 'pulse 0.5s ease-in-out',
                                    backgroundColor: 'rgb(63, 156, 111)',
                                    marginRight: '-17px'
                                  }}>
                                    Total Weight: <strong>{totalWeights[obj.objectivecode] !== undefined ? totalWeights[obj.objectivecode] : '0.00'}</strong>
                                  </span>
                                </div>
                              </div>
                            </td>
                          </tr>

                          {/* Entry rows - only show if expanded */}
                          {expandedObjectives[obj.objectivecode] && objEntries.map(row => {
                            const status = row.statuscode || 'T01';
                            const statusInfo = getRowStatusInfo(status);
                            const rowBgColor = statusInfo.color;
                            const rowBorderColor = statusInfo.borderColor;
                            const hoverBgColor = status === 'T04' ? '#c8e6c9' : status === 'T02' ? '#ffe6b3' : status === 'T03' ? '#ffcccc' : '#f0f8ff';
                            
                            return (
                            <React.Fragment key={row.id}>
                              {/* REMARKS ROW - For T03 Resubmitted Status (DISPLAYED ABOVE) */}
                            

                              {/* SINGLE ROW: ALL DATA + PERFORMANCE + ACTIONS (11 columns) */}
                              <tr 
                                key={`data-row-${row.id}`}
                                data-row-id={row.id}
                                className={row.isSaved ? 'bg-success bg-opacity-10' : 'bg-light'} 
                                style={{
                                  borderLeft: `5px solid ${rowBorderColor}`,
                                  height: '40px',
                                  fontWeight: row.isSaved ? '500' : 'normal',
                                  transition: 'background-color 0.2s ease, box-shadow 0.2s ease',
                                  backgroundColor: rowBgColor,
                                  position: 'relative'
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.backgroundColor = hoverBgColor;
                                  // Show remarks tooltip on entire row hover for T03
                                  if (status === 'T03') {
                                    const remarksTooltips = e.currentTarget.querySelectorAll('[data-remarks-tooltip]');
                                    remarksTooltips.forEach(el => {
                                      el.style.opacity = '1';
                                      el.style.visibility = 'visible';
                                      el.style.pointerEvents = 'auto';
                                    });
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.backgroundColor = rowBgColor;
                                  // Hide remarks tooltip when leaving row
                                  if (status === 'T03') {
                                    const remarksTooltips = e.currentTarget.querySelectorAll('[data-remarks-tooltip]');
                                    remarksTooltips.forEach(el => {
                                      el.style.opacity = '0';
                                      el.style.visibility = 'hidden';
                                      el.style.pointerEvents = 'none';
                                    });
                                  }
                                }}
                              >
                                
                                {/* ACTION CODE */}
                                <td colSpan="1" style={{verticalAlign: 'middle', padding: '0.2rem', backgroundColor: '#f8f9fa', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'actionCode' ? '3px solid #dc3545' : 'none', overflow: 'hidden', maxWidth: '100%'}}>
                                  <div style={{position: 'relative', width: '100%', maxWidth: '100%', overflow: 'hidden'}}>
                                    {row.isSaved && !row.isEditing ? (
                                      <small>{row.actionName || row.actionCode || '-'}</small>
                                    ) : row.isEditing && row.multipleEntries ? (
                                      <CreatableSelect
                                        isSearchable
                                        options={(actions[row.objectCode] || [])
                                          .filter(a => !a.actioncode.includes('XX'))
                                          .map(action => ({
                                            value: action.actioncode,
                                            label: action.actiondescription
                                          }))}
                                        value={row.actionCode && row.actionCode.trim() !== '' ? {
                                          value: row.actionCode,
                                          label: row.actionName || row.actionCode
                                        } : null}
                                        onChange={(option) => {
                                          if (option) {
                                            const actualActions = (actions[row.objectCode] || []).filter(a => !a.actioncode.includes('XX'));
                                            setRows(rows.map(r =>
                                              r.id === row.id
                                                ? { 
                                                    ...r, 
                                                    actionCode: option.value, 
                                                    actionName: option.label || '', 
                                                    successIndicatorCode: '',
                                                    siName: '',
                                                    siDescription: ''
                                                  }
                                                : r
                                            ));
                                            // Clear tooltip error when user selects action code
                                            if (tooltipError?.rowId === row.id && (tooltipError?.field === 'actionCode' || tooltipError?.field === 'successIndicatorCode')) {
                                              setTooltipError(null);
                                            }
                                            // Clear input value when selection is made
                                            setActionInputValues({...actionInputValues, [row.id]: ''});
                                            fetchSuccessIndicators(row.objectCode, option.value);
                                          } else {
                                            setRows(rows.map(r =>
                                              r.id === row.id
                                                ? { 
                                                    ...r, 
                                                    actionCode: '', 
                                                    actionName: '', 
                                                    successIndicatorCode: '',
                                                    siName: '',
                                                    siDescription: ''
                                                  }
                                                : r
                                            ));
                                          }
                                        }}
                                        inputValue={actionInputValues[row.id] || ''}
                                        onInputChange={(value) => setActionInputValues({...actionInputValues, [row.id]: value})}
                                        onCreateOption={(inputValue) => {
                                          if (inputValue && inputValue.trim() !== '') {
                                            showConfirmAlert(
                                              'Add New Action?',
                                              `Are you sure you want to add this action?\n\n"${inputValue}"`
                                            ).then((result) => {
                                              if (result.isConfirmed) {
                                                saveInlineAction(row.id, row.objectCode, inputValue);
                                                // Keep the input value in the field during processing
                                                setRows(rows.map(r =>
                                                  r.id === row.id
                                                    ? { ...r, actionName: inputValue }
                                                    : r
                                                ));
                                                // Clear input value after action is confirmed
                                                setActionInputValues({...actionInputValues, [row.id]: ''});
                                              }
                                            });
                                          }
                                        }}
                                        isClearable={false}
                                        isDisabled={row.isSaved && !row.isEditing || isFormSubmitted}
                                        classNamePrefix="react-select"
                                        placeholder="Enter Action"
                                        formatCreateLabel={(value) => (
    <span>
      ➕<strong style={{color: '#28a745', fontWeight: '700'}}>Add</strong> "{value}"
    </span>
  )}
                                        styles={{
                                          control: (base) => ({
                                            ...base,
                                            fontSize: '0.95rem',
                                            minHeight: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: '500',
                                            backgroundColor: '#fff',
                                            width: '100%',
                                            maxWidth: '100%',
                                            overflow: 'hidden',
                                            boxSizing: 'border-box'
                                          }),
                                          placeholder: (base) => ({
                                            ...base,
                                            fontSize: '0.85rem',
                                            color: '#999',
                                            display: 'block',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                          }),
                                          input: (base) => ({
                                            ...base,
                                            fontSize: '0.95rem',
                                            textAlign: 'center',
                                            width: '100%',
                                            fontWeight: '500',
                                            margin: 0,
                                            padding: 0,
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                          }),
                                          option: (base, state) => ({
                                            ...base,
                                            fontSize: '0.95rem',
                                            fontWeight: '500',
                                            backgroundColor: state.isSelected ? '#0066cc' : state.isFocused ? '#e6f4ff' : 'white',
                                            color: state.isSelected ? 'white' : '#333',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            maxWidth: '100%'
                                          }),
                                          singleValue: (base) => ({
                                            ...base,
                                            fontSize: '0.95rem',
                                            fontWeight: '500',
                                            color: '#333',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            maxWidth: 'calc(100% - 8px)'
                                          }),
                                          indicatorSeparator: (base) => ({
                                            ...base,
                                            display: 'none'
                                          }),
                                          dropdownIndicator: (base) => ({
                                            ...base,
                                            display: 'none'
                                          }),
                                          menu: (base) => ({
                                            ...base,
                                            zIndex: 150,
                                            position: 'absolute',
                                            maxWidth: '400px',
                                            overflow: 'hidden'
                                          })
                                        }}
                                        menuPortalTarget={document.body}
                                        menuPlacement="auto"
                                      />
                                    ) : (
                                      <small>{row.actionName || row.actionCode || '-'}</small>
                                    )}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'actionCode' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* SUCCESS INDICATOR - ALWAYS AVAILABLE DIRECTLY FROM API (NOT DEPENDENT ON ACTION CODE) */}
                                <td colSpan="1" style={{verticalAlign: 'middle', padding: '0.3rem', width: '20%', backgroundColor: '#f8f9fa', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'successIndicatorCode' ? '3px solid #dc3545' : 'none', overflow: 'hidden', maxWidth: '100%'}}>
                                  <div style={{position: 'relative', width: '100%', maxWidth: '100%', overflow: 'hidden'}}>
                                    {row.isSaved && !row.isEditing ? (
                                      <small>{row.siName ? row.siName : '-'}</small>
                                    ) : row.isEditing && row.multipleEntries ? (
                                      // For 032X: Use CreatableSelect, otherwise use regular select
                                      row.objectCode === '032X' ? (
                                        <CreatableSelect
                                          isSearchable
                                          options={(successIndicators[row.objectCode] || [])
                                            .map(si => ({
                                              value: si.successindicatorcode,
                                              label: si.successindicatordescription
                                            }))}
                                          value={row.successIndicatorCode && row.successIndicatorCode.trim() !== '' ? {
                                            value: row.successIndicatorCode,
                                            label: row.siName || row.successIndicatorCode
                                          } : null}
                                          onChange={(option) => {
                                            if (option) {
                                              handleSIChange(row.id, row.objectCode, row.actionCode, option.value);
                                            } else {
                                              setRows(rows.map(r =>
                                                r.id === row.id
                                                  ? { 
                                                      ...r, 
                                                      successIndicatorCode: '', 
                                                      siName: '', 
                                                      siDescription: ''
                                                    }
                                                  : r
                                              ));
                                            }
                                          }}
                                          inputValue={siInputValues[row.id] || ''}
                                          onInputChange={(value) => setSIInputValues({...siInputValues, [row.id]: value})}
                                          onCreateOption={(inputValue) => {
                                            if (inputValue && inputValue.trim() !== '') {
                                              showConfirmAlert(
                                                'Add New Success Indicator?',
                                                `Are you sure you want to add this SI?\n\n"${inputValue}"`
                                              ).then((result) => {
                                                if (result.isConfirmed) {
                                                  // For 032X: Use hardcoded actionCode '032XAXXXXXX'
                                                  // Pass only description, use default values:
                                                  // - weightperunitofactivity = 0
                                                  // - unit = 'Number'
                                                  // - defaultorfixed = 'All'
                                                  const actionCodeForSI = row.objectCode === '032X' ? '032XAXXXXXX' : row.actionCode;
                                                  saveInlineSI(row.id, row.objectCode, actionCodeForSI, inputValue);  // Uses default weight=0, weightType='Number'
                                                  
                                                  // Keep the input value in the field during processing
                                                  setRows(rows.map(r =>
                                                    r.id === row.id
                                                      ? { ...r, siName: inputValue }
                                                      : r
                                                  ));
                                                  // Clear input value after SI is confirmed
                                                  setSIInputValues({...siInputValues, [row.id]: ''});
                                                }
                                              });
                                            }
                                          }}
                                          isClearable={false}
                                          isDisabled={row.isSaved && !row.isEditing || isFormSubmitted}
                                          classNamePrefix="react-select"
                                          placeholder="Enter Success Indicator"
                                            formatCreateLabel={(value) => (
    <span>
      ➕<strong style={{color: '#28a745', fontWeight: '700'}}>Add</strong> "{value}"
    </span>
  )}
                                          styles={{
                                            control: (base) => ({
                                              ...base,
                                              fontSize: '0.85rem',
                                              minHeight: '32px',
                                              height: '32px',
                                              display: 'flex',
                                              alignItems: 'center',
                                              justifyContent: 'center',
                                              fontWeight: '500',
                                              backgroundColor: '#fff',
                                              width: '100%',
                                              maxWidth: '100%',
                                              overflow: 'hidden',
                                              boxSizing: 'border-box'
                                            }),
                                            placeholder: (base) => ({
                                              ...base,
                                              fontSize: '0.75rem',
                                              color: '#999',
                                              display: 'block',
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis'
                                            }),
                                            input: (base) => ({
                                              ...base,
                                              fontSize: '0.85rem',
                                              textAlign: 'center',
                                              width: '100%',
                                              fontWeight: '500',
                                              margin: 0,
                                              padding: 0,
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis'
                                            }),
                                            option: (base, state) => ({
                                              ...base,
                                              fontSize: '0.85rem',
                                              fontWeight: '500',
                                              backgroundColor: state.isSelected ? '#0066cc' : state.isFocused ? '#e6f4ff' : 'white',
                                              color: state.isSelected ? 'white' : '#333',
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis',
                                              whiteSpace: 'nowrap',
                                              maxWidth: '100%'
                                            }),
                                            singleValue: (base) => ({
                                              ...base,
                                              fontSize: '0.85rem',
                                              fontWeight: '500',
                                              color: '#333',
                                              overflow: 'hidden',
                                              textOverflow: 'ellipsis',
                                              whiteSpace: 'nowrap',
                                              maxWidth: 'calc(100% - 8px)'
                                            }),
                                            indicatorSeparator: (base) => ({
                                              ...base,
                                              display: 'none'
                                            }),
                                            dropdownIndicator: (base) => ({
                                              ...base,
                                              display: 'none'
                                            }),
                                            menu: (base) => ({
                                              ...base,
                                              zIndex: 150,
                                              position: 'absolute',
                                              maxWidth: '400px',
                                              overflow: 'hidden'
                                            })
                                          }}
                                          menuPortalTarget={document.body}
                                          menuPlacement="auto"
                                        />
                                      ) : (
                                        // Regular select for non-032X objectives
                                        <select 
                                          className="form-select form-select-sm form-control-modern"
                                          value={row.successIndicatorCode || ''}
                                          onChange={(e) => {
                                            const siCode = e.target.value;
                                            if (siCode) {
                                              handleSIChange(row.id, row.objectCode, row.actionCode, siCode);
                                            }
                                          }}
                                          disabled={!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted}
                                          style={{
                                            fontSize: '0.75rem',
                                            padding: '0.35rem',
                                            borderRadius: '4px',
                                            border: '1px solid #ddd',
                                            backgroundColor: (row.isSaved && !row.isEditing) || isFormSubmitted ? '#f0f0f0' : '#fff',
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                            cursor: !isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted ? 'not-allowed' : 'pointer',
                                            opacity: (row.isSaved && !row.isEditing) || isFormSubmitted ? 0.6 : 1,
                                            width: '100%',
                                            maxWidth: '100%',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            boxSizing: 'border-box'
                                          }}
                                        >
                                          <option value="">Select Success Indicator</option>
                                          {successIndicators[row.objectCode]?.map(si => (
                                            <option key={si.successindicatorcode} value={si.successindicatorcode}>
                                              {si.successindicatordescription}
                                            </option>
                                          )) || []}
                                        </select>
                                      )
                                    ) : (
                                      <small>{row.siName ? row.siName : '-'}</small>
                                    )}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'successIndicatorCode' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* WEIGHT TYPE / UNIT FIELD - Conditional display based on unitPreferred (Fixed vs Default) */}
                                <td colSpan="1" style={{verticalAlign: 'middle', padding: '0.3rem', fontSize:'0.9rem',textAlign: 'center', width: '8%', backgroundColor: '#f8f9fa'}}>
                                  {/* FOR MULTIPLE ENTRIES (multipleEntries = 'Yes'): Apply Fixed vs Default logic from API */}
                                  {row.multipleEntries ? (
                                    <>
                                      {!row.successIndicatorCode && row.objectCode !== '032X' ? (
                                        // For non-032X: Show "Select S.I." if SI not selected yet
                                        <span style={{color: '#999', fontSize: '0.8rem', fontStyle: 'italic', padding: '0.3rem'}}>Select S.I. →</span>
                                      ) : (row.unitPreferred === 'Fixed' && row.objectCode !== '032X') ? (
                                        // FIXED MODE (except 032X): Show unit value as read-only with (Fixed) indicator - NO dropdown
                                        // For 032X: Always show dropdown to allow type selection
                                        <small style={{
                                          fontWeight: '600', 
                                          color: '#0066cc', 
                                          padding: '0.3rem 0.5rem', 
                                          display: 'block',
                                          backgroundColor: '#e8f4ff',
                                          borderRadius: '3px',
                                          border: '1px solid #b3d7f0'
                                        }}>
                                          <span>{row.selectedWeightType && unitDatatypes.find(t => t.unitdatatypecode === row.selectedWeightType) 
                                            ? unitDatatypes.find(t => t.unitdatatypecode === row.selectedWeightType).unitdatatypecodedescription 
                                            : '—'}</span>
                                          <br />
                                          {/* <span style={{fontSize: '0.65rem', color: '#666', fontWeight: 'normal'}}>(Fixed)</span> */}
                                        </small>
                                      ) : (
                                        // DEFAULT MODE or 032X: Show selection dropdown - user can change type
                                        <select 
                                          className="form-select form-select-sm form-control-modern"
                                          value={row.selectedWeightType || ''}
                                          onChange={(e) => {
                                            handleWeightTypeChange(row.id, e.target.value);
                                            // For 032X: auto-save if weight is already filled
                                            if (row.objectCode === '032X' && row.weightperunitofactivity) {
                                              setTimeout(() => {
                                                const updatedRow = rows.find(r => r.id === row.id);
                                                if (updatedRow) saveRow(updatedRow);
                                              }, 300);
                                            }
                                          }}
                                          disabled={!isCentreLocked() || (row.isSaved && !row.isEditing && row.objectCode !== '032X') || isFormSubmitted}
                                          style={{
                                            fontSize: '0.85rem',
                                            padding: '0.45rem',
                                            borderRadius: '4px',
                                            border: '1px solid #ddd',
                                            backgroundColor: (!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted) ? '#f0f0f0' : '#fff',
                                            boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                            cursor: (!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted) ? 'not-allowed' : 'pointer',
                                            appearance: 'none',
                                            backgroundImage: 'none',
                                            paddingRight: '0.75rem',
                                            opacity: (!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted) ? 0.6 : 1
                                          }}
                                        >
                                          {unitDatatypes.map(type => (
                                            <option key={type.unitdatatypecode} value={type.unitdatatypecode}>
                                              {type.unitdatatypecodedescription}
                                            </option>
                                          ))}
                                        </select>
                                      )}
                                    </>
                                  ) : (
                                    // FOR SINGLE ENTRIES (multipleEntries = 'No'): Use old behavior
                                    (row.isEditing && row.successIndicatorCode) ? (
                                      <select 
                                        className="form-select form-select-sm form-control-modern"
                                        value={row.selectedWeightType || ''}
                                        onChange={(e) => handleWeightTypeChange(row.id, e.target.value)}
                                        disabled={!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted}
                                        style={{
                                          fontSize: '0.85rem',
                                          padding: '0.45rem',
                                          borderRadius: '4px',
                                          border: '1px solid #ddd',
                                          backgroundColor: (!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted) ? '#f0f0f0' : '#fff',
                                          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                                          cursor: (!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted) ? 'not-allowed' : 'pointer',
                                          appearance: 'none',
                                          backgroundImage: 'none',
                                          paddingRight: '0.75rem',
                                          opacity: (!isCentreLocked() || (row.isSaved && !row.isEditing) || isFormSubmitted) ? 0.6 : 1
                                        }}
                                      >
                                        {unitDatatypes.map(type => (
                                          <option key={type.unitdatatypecode} value={type.unitdatatypecode}>
                                            {type.unitdatatypecodedescription}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      <small style={{
                                        fontWeight: '600', 
                                        color: '#0066cc', 
                                        padding: '0.3rem 0.5rem', 
                                        display: 'block',
                                        borderRadius: '3px'
                                      }}>
                                        {row.selectedWeightType && unitDatatypes.find(t => t.unitdatatypecode === row.selectedWeightType) 
                                          ? unitDatatypes.find(t => t.unitdatatypecode === row.selectedWeightType).unitdatatypecodedescription 
                                          : '—'}
                                      </small>
                                    )
                                  )}
                                </td>
{/* 🎯 TARGET INPUT - Dynamic based on weight type */}
                                <td colSpan="1" style={{fontSize: '0.75rem', padding: '0.2rem', verticalAlign: 'middle', backgroundColor: '#e7f3ff', fontWeight:'bold',textAlign: 'center', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'targetValue' ? '3px solid #dc3545' : 'none'}}>
                                  <div style={{position: 'relative'}}>
                                    {renderTargetInput(row)}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'targetValue' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.9rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto',
                                        fontWeight:'bold'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* WEIGHT VALUE COLUMN - Display weight value or editable for 032X */}
                              {/* WEIGHT VALUE COLUMN - Display weight value or editable for 032X */}
<td colSpan="1" className="text-center" style={{verticalAlign: 'middle', padding: '0.3rem', backgroundColor: '#f8f9fa', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'weightValue' ? '3px solid #dc3545' : 'none'}}>
  <div style={{position: 'relative'}}>
    {row.objectCode === '032X' ? (
      // For 032X: Show editable weight input - only needs Type to be selected
      <input
        type="number"
        step="0.01"
        placeholder="Weight"
        value={row.weightperunitofactivity || ''}
        onChange={(e) => {
          handleWeightEntry032X(row.id, parseFloat(e.target.value) || 0);
          // Clear tooltip error when user starts entering weight
          if (tooltipError?.rowId === row.id && tooltipError?.field === 'weightValue') {
            setTooltipError(null);
          }
        }}
        disabled={!row.selectedWeightType || (row.isSaved && !row.isEditing) || row.statuscode === 'T02' || row.statuscode === 'T04' || row.statuscode === 'T03'}
        style={{
          width: '100%',
          padding: '0.35rem',
          fontSize: '0.8rem',
          border: tooltipError?.rowId === row.id && tooltipError?.field === 'weightValue' ? '2px solid #dc3545' : '1px solid #ddd',
          borderRadius: '4px',
          textAlign: 'center',
          backgroundColor: !row.selectedWeightType ? '#f0f0f0' : (row.isSaved && !row.isEditing) ? '#e8e8e8' : '#fff',
          cursor: !row.selectedWeightType ? 'not-allowed' : (row.isSaved && !row.isEditing) ? 'default' : 'text',
          opacity: !row.selectedWeightType ? 0.6 : (row.isSaved && !row.isEditing) ? 0.7 : 1
        }}
        title={!row.selectedWeightType ? 'Please select Type first' : (row.isSaved && !row.isEditing) ? 'Click Edit to modify weight' : 'Enter weight value'}
      />
    ) : (
      // For other objectives: Show read-only weight display
      <small className="textAlign: 'center'">
        {row.weightValue ? (
          <>
            <strong>{row.weightValue.value || row.weightValue}</strong>
            {row.weightValue.unit && <span> {row.weightValue.unit}</span>}
          </>
        ) : (
          <span>-</span>
        )}
      </small>
    )}
    
    {/* TOOLTIP ERROR - Shows below weight field like Target does */}
    {tooltipError?.rowId === row.id && tooltipError?.field === 'weightValue' && (
      <div style={{
        position: 'absolute',
        top: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginTop: '4px',
        backgroundColor: '#dc3545',
        color: 'white',
        padding: '6px 12px',
        borderRadius: '4px',
        fontSize: '0.75rem',
        zIndex: 1000,
        whiteSpace: 'nowrap',
        pointerEvents: 'auto',
        fontWeight: 'bold'
      }}>
        {tooltipError.message}
        <div style={{
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '0',
          height: '0',
          borderLeft: '6px solid transparent',
          borderRight: '6px solid transparent',
          borderBottom: '6px solid #dc3545'
        }}></div>
      </div>
    )}
  </div>
</td>

                                
                                {/* EXCELLENT INPUT */}
                                <td colSpan="1" style={{fontSize: '0.75rem', padding: '0.2rem', verticalAlign: 'middle', backgroundColor: '#e7f3ff', textAlign: 'center', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'excellent' ? '3px solid #dc3545' : 'none'}}>
                                  <div style={{position: 'relative'}}>
                                    {renderWeightInput(row, 'excellent')}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'excellent' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* VERY GOOD INPUT */}
                                <td colSpan="1" style={{fontSize: '0.75rem', padding: '0.2rem', verticalAlign: 'middle', backgroundColor: '#e7f3ff', textAlign: 'center', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'veryGood' ? '3px solid #dc3545' : 'none'}}>
                                  <div style={{position: 'relative'}}>
                                    {renderWeightInput(row, 'veryGood')}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'veryGood' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* GOOD INPUT */}
                                <td colSpan="1" style={{fontSize: '0.75rem', padding: '0.2rem', verticalAlign: 'middle', backgroundColor: '#e7f3ff', textAlign: 'center', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'good' ? '3px solid #dc3545' : 'none'}}>
                                  <div style={{position: 'relative'}}>
                                    {renderWeightInput(row, 'good')}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'good' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* FAIR INPUT */}
                                <td colSpan="1" style={{fontSize: '0.75rem', padding: '0.2rem', verticalAlign: 'middle', backgroundColor: '#e7f3ff', textAlign: 'center', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'fair' ? '3px solid #dc3545' : 'none'}}>
                                  <div style={{position: 'relative'}}>
                                    {renderWeightInput(row, 'fair')}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'fair' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* POOR INPUT */}
                                <td colSpan="1" style={{fontSize: '0.75rem', padding: '0.2rem', verticalAlign: 'middle', backgroundColor: '#e7f3ff', textAlign: 'center', borderTop: tooltipError?.rowId === row.id && tooltipError?.field === 'poor' ? '3px solid #dc3545' : 'none'}}>
                                  <div style={{position: 'relative'}}>
                                    {renderWeightInput(row, 'poor')}
                                    {tooltipError?.rowId === row.id && tooltipError?.field === 'poor' && (
                                      <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: '50%',
                                        transform: 'translateX(-50%)',
                                        marginTop: '4px',
                                        backgroundColor: '#dc3545',
                                        color: 'white',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        zIndex: 1000,
                                        whiteSpace: 'nowrap',
                                        pointerEvents: 'auto'
                                      }}>
                                        {tooltipError.message}
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '100%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          width: '0',
                                          height: '0',
                                          borderLeft: '6px solid transparent',
                                          borderRight: '6px solid transparent',
                                          borderBottom: '6px solid #dc3545'
                                        }}></div>
                                      </div>
                                    )}
                                  </div>
                                </td>

                                {/* SINGLE ACTIONS COLUMN: BUTTONS FOR T01/T03, SUBMITTED/APPROVED BADGES FOR T02/T04/T07 */}
                                <td colSpan="1" style={{verticalAlign: 'middle', padding: '0.25rem', backgroundColor: (status === 'T03' && row.remarksofcentres) ? '#ffe6e6' : '#f0f8ff', minWidth: '180px', transition: 'background-color 0.2s ease', position: 'relative'}} onMouseEnter={(e) => {if (status === 'T03' && row.remarksofcentres) { e.currentTarget.style.backgroundColor = '#ffcccc'; e.currentTarget.parentElement.style.backgroundColor = '#ffe6e6'; e.currentTarget.parentElement.style.boxShadow = '0 0 8px rgba(220, 53, 69, 0.3)'; }}} onMouseLeave={(e) => {e.currentTarget.style.backgroundColor = (status === 'T03' && row.remarksofcentres) ? '#ffe6e6' : '#f0f8ff'; e.currentTarget.parentElement.style.backgroundColor = 'transparent'; e.currentTarget.parentElement.style.boxShadow = 'none';}}>
                                  {(() => { 
                                    const isAprOnT02 = (status === 'T02' && userRole === 'APR');
                                    console.log('🔍 [BUTTON DEBUG]', {
                                      rowId: row.id, 
                                      status: status, 
                                      statusType: typeof status,
                                      userRole: userRole, 
                                      userRoleType: typeof userRole,
                                      isT02: status === 'T02',
                                      isAPR: userRole === 'APR',
                                      finalCondition: isAprOnT02
                                    }); 
                                    return isAprOnT02; 
                                  })() ? (
                                    // 🟢 APR USER ON T02: Show APPROVAL BUTTONS
                                    <div style={{display: 'flex', gap: '0.2rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap', width: '100%', overflow: 'hidden', position: 'relative'}}>
                                      {/* APPROVE BUTTON */}
                                      <button 
                                        className="btn btn-sm"
                                        onClick={() => {
                                          console.log('🟢 [ROW APPROVE] Approving row:', row.id);
                                          Swal.fire({
                                            title: 'Approve Target?',
                                            // text: `Approve this target for ${row.actionCode}?`,
                                            icon: 'question',
                                            showCancelButton: true,
                                            confirmButtonColor: '#28a745',
                                            cancelButtonColor: '#6c757d',
                                            confirmButtonText: 'Yes, Approve',
                                            cancelButtonText: 'Cancel'
                                          }).then((result) => {
                                            if (result.isConfirmed) {
                                              approveSingleTarget(row);
                                            }
                                          });
                                        }}
                                        disabled={loading}
                                        title="Approve this target"
                                        style={{
                                          fontSize: '0.65rem',
                                          padding: '0.25rem 0.35rem',
                                          minWidth: '24px',
                                          flex: '0 0 auto',
                                          backgroundColor: '#28a745',
                                          color: 'white',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s ease',
                                          fontWeight: '600'
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.backgroundColor = '#20c997';
                                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(40, 167, 69, 0.3)';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.backgroundColor = '#28a745';
                                          e.currentTarget.style.boxShadow = 'none';
                                        }}
                                      >
                                        <Check size={11} />
                                      </button>

                                      {/* REJECT BUTTON */}
                                      <button 
                                        className="btn btn-sm"
                                        onClick={async () => {
                                          console.log('🔴 [ROW REJECT] Rejecting row:', row.id);
                                          const { value: remarks } = await Swal.fire({
                                            title: 'Reject Target?',
                                            input: 'textarea',
                                            inputLabel: 'Remarks for Rejection',
                                            inputPlaceholder: 'Enter reason for rejection...',
                                            inputAttributes: {
                                              'aria-label': 'Enter remarks'
                                            },
                                            showCancelButton: true,
                                            confirmButtonText: 'Reject',
                                            confirmButtonColor: '#dc3545',
                                            cancelButtonText: 'Cancel'
                                          });

                                          if (remarks !== undefined && remarks.trim() !== '') {
                                            console.log('🔴 [ROW REJECT] Confirmed with remarks:', remarks.substring(0, 50));
                                            try {
                                              setLoading(true);
                                              const url = `${API_ENDPOINTS.TARGETS || '/api/targets'}/reject/${selectedFY}/${centrecode}/${row.actionCode}/${row.successIndicatorCode}`;
                                              const payload = { userid: userid, remarks: remarks };
                                              
                                              console.log('📤 [ROW REJECT] Sending request to:', url);
                                              console.log('   Payload:', payload);
                                              
                                              const response = await fetch(url, {
                                                method: 'PUT',
                                                headers: { 'Content-Type': 'application/json' },
                                                body: JSON.stringify(payload)
                                              });

                                              if (!response.ok) {
                                                try {
                                                  const errorData = await response.json();
                                                  throw new Error(errorData.message || 'Failed to reject target');
                                                } catch (parseErr) {
                                                  throw new Error('Failed to reject target');
                                                }
                                              }

                                              // Try to parse response as JSON, but handle empty responses
                                              let result = null;
                                              try {
                                                const text = await response.text();
                                                if (text && text.trim()) {
                                                  result = JSON.parse(text);
                                                  console.log('✅ [ROW REJECT] Success:', result);
                                                } else {
                                                  console.log('✅ [ROW REJECT] Success (empty response body)');
                                          setLoading(false);
                                                }
                                              } catch (parseErr) {
                                                console.warn('✅ [ROW REJECT] Response parsing warning (non-critical):', parseErr.message);
                                                result = { success: true };
                                              }
                                              
                                              // Update row status to rejected
                                              setRows(rows.map(r =>
                                                r.id === row.id ? { ...r, statuscode: 'T03', centrelevelapproveduserid: userid, remarksofcentres: remarks } : r
                                              ));

                                              showAlert('Target rejected successfully!', 'success', 'Success');
                                            } catch (err) {
                                              console.error('❌ [ROW REJECT] Error:', err.message);
                                              showAlert(getUserReadableMessage(err.message), 'error', 'Error');
                                            } finally {
                                              setLoading(false);
                                            }
                                          } else if (remarks !== undefined) {
                                            showAlert('Please enter remarks for rejection', 'warning', 'Required');
                                          }
                                        }}
                                        disabled={loading}
                                        title="Reject this target"
                                        style={{
                                          fontSize: '0.65rem',
                                          padding: '0.25rem 0.35rem',
                                          minWidth: '24px',
                                          flex: '0 0 auto',
                                          backgroundColor: '#dc3545',
                                          color: 'white',
                                          border: 'none',
                                          borderRadius: '4px',
                                          cursor: 'pointer',
                                          transition: 'all 0.2s ease',
                                          fontWeight: '600'
                                        }}
                                        onMouseEnter={(e) => {
                                          e.currentTarget.style.backgroundColor = '#c82333';
                                          e.currentTarget.style.boxShadow = '0 2px 6px rgba(220, 53, 69, 0.3)';
                                        }}
                                        onMouseLeave={(e) => {
                                          e.currentTarget.style.backgroundColor = '#dc3545';
                                          e.currentTarget.style.boxShadow = 'none';
                                        }}
                                      >
                                        <X size={11} />
                                      </button>
                                    </div>
                                  ) : status === 'T02' ? (
                                    // 🔒 SUBMITTED (non-APR users): Show locked badge
                                    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%'}}>
                                      <div 
                                        style={{
                                          backgroundColor: '#ff9800',
                                          color: 'white',
                                          padding: '0.4rem 0.8rem',
                                          borderRadius: '6px',
                                          fontSize: '0.7rem',
                                          fontWeight: '700',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.4rem',
                                          boxShadow: '0 2px 6px rgba(255, 152, 0, 0.3)',
                                          whiteSpace: 'nowrap'
                                        }}
                                        title='🔒 Submitted - Awaiting approval'
                                      >
                                        <span style={{fontSize: '0.8rem'}}>🔒</span>
                                        Submitted
                                      </div>
                                    </div>
                                  ) : (status === 'T03') ? (
                                    // ⚠️ REJECTED: Show badge + Edit button (or Save button when editing)
                                    <div style={{display: 'flex', gap: '0.2rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap', width: '100%', overflow: 'visible', position: 'relative'}}>
                                      {!row.isEditing ? (
                                        // NOT EDITING - Show Rejected badge + Edit button
                                        <>
                                          <div 
                                            style={{
                                              backgroundColor: '#dc3545',
                                              color: 'white',
                                              padding: '0.4rem 0.8rem',
                                              borderRadius: '6px',
                                              fontSize: '0.7rem',
                                              fontWeight: '700',
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: '0.4rem',
                                              boxShadow: '0 2px 6px rgba(220, 53, 69, 0.3)',
                                              whiteSpace: 'nowrap',
                                              transition: 'all 0.2s ease',
                                              cursor: 'pointer',
                                              position: 'relative'
                                            }}
                                            title="Rejected - Hover row to see remarks"
                                          >
                                            <span style={{fontSize: '0.8rem'}}>⚠️</span>
                                            Rejected
                                          </div>

                                          {/* EDIT BUTTON - For non-APR users on T03 status */}
                                          {userRole !== 'APR' && (
                                            <button 
                                              className="btn btn-sm"
                                              onClick={() => requestEditRow(row.id)}
                                              disabled={!row.isSaved || loading}
                                              title="Click to edit and resubmit"
                                              style={{
                                                fontSize: '0.65rem',
                                                padding: '0.25rem 0.35rem',
                                                minWidth: '24px',
                                                flex: '0 0 auto',
                                                backgroundColor: (row.isSaved && !loading) ? '#0066cc' : '#e9ecef',
                                                color: (row.isSaved && !loading) ? 'white' : '#999',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: (row.isSaved && !loading) ? 'pointer' : 'not-allowed',
                                                transition: 'all 0.2s ease',
                                                fontWeight: '600'
                                              }}
                                              onMouseEnter={(e) => {
                                                if (row.isSaved && !loading) {
                                                  e.currentTarget.style.backgroundColor = '#0052a3';
                                                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 102, 204, 0.3)';
                                                }
                                              }}
                                              onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = (row.isSaved && !loading) ? '#0066cc' : '#e9ecef';
                                                e.currentTarget.style.boxShadow = 'none';
                                              }}
                                            >
                                              ✏️
                                            </button>
                                          )}

                                          {/* DELETE BUTTON - For non-APR users on T03 status, only for non-mandatory objectives */}
                                          {userRole !== 'APR' && row.mandatory !== 'Yes' && (
                                            <button 
                                              className="btn btn-sm"
                                              onClick={() => requestDeleteRow(row.id)}
                                              disabled={!row.isSaved || loading}
                                              title="Click to delete this rejected entry"
                                              style={{
                                                fontSize: '0.65rem',
                                                padding: '0.25rem 0.35rem',
                                                minWidth: '24px',
                                                flex: '0 0 auto',
                                                backgroundColor: (row.isSaved && !loading) ? '#dc3545' : '#e9ecef',
                                                color: (row.isSaved && !loading) ? 'white' : '#999',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: (row.isSaved && !loading) ? 'pointer' : 'not-allowed',
                                                transition: 'all 0.2s ease',
                                                fontWeight: '600'
                                              }}
                                              onMouseEnter={(e) => {
                                                if (row.isSaved && !loading) {
                                                  e.currentTarget.style.backgroundColor = '#c82333';
                                                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(220, 53, 69, 0.3)';
                                                }
                                              }}
                                              onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = (row.isSaved && !loading) ? '#dc3545' : '#e9ecef';
                                                e.currentTarget.style.boxShadow = 'none';
                                              }}
                                            >
                                              🗑️
                                            </button>
                                          )}

                                          {/* CLEAR BUTTON - For non-APR users on T03 status, only for mandatory objectives */}
                                          {userRole !== 'APR' && row.mandatory === 'Yes' && (
                                            <button 
                                              className="btn btn-sm"
                                              onClick={() => clearRowValues(row.id)}
                                              disabled={!row.isSaved || loading}
                                              title="Click to clear all values from this rejected entry"
                                              style={{
                                                fontSize: '0.65rem',
                                                padding: '0.25rem 0.35rem',
                                                minWidth: '24px',
                                                flex: '0 0 auto',
                                                backgroundColor: (row.isSaved && !loading) ? '#ffc107' : '#e9ecef',
                                                color: (row.isSaved && !loading) ? '#533f03' : '#999',
                                                border: 'none',
                                                borderRadius: '4px',
                                                cursor: (row.isSaved && !loading) ? 'pointer' : 'not-allowed',
                                                transition: 'all 0.2s ease',
                                                fontWeight: '600'
                                              }}
                                              onMouseEnter={(e) => {
                                                if (row.isSaved && !loading) {
                                                  e.currentTarget.style.backgroundColor = '#ffb300';
                                                  e.currentTarget.style.boxShadow = '0 2px 6px rgba(255, 193, 7, 0.4)';
                                                }
                                              }}
                                              onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = (row.isSaved && !loading) ? '#ffc107' : '#e9ecef';
                                                e.currentTarget.style.boxShadow = 'none';
                                              }}
                                            >
                                              🧹
                                            </button>
                                          )}
                                        </>
                                      ) : (
                                        // EDITING - Show Save button
                                        <button 
                                          className="btn btn-sm"
                                          onClick={async () => {resubmitRejectedRow(row);}}
                                          disabled={!row.isSaved || loading}
                                          title="Click to save and resubmit your changes"
                                          style={{
                                            fontSize: '0.7rem',
                                            padding: '0.4rem 0.8rem',
                                            flex: '0 0 auto',
                                            backgroundColor: (row.isSaved && !loading) ? '#28a745' : '#e9ecef',
                                            color: (row.isSaved && !loading) ? 'white' : '#999',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: (row.isSaved && !loading) ? 'pointer' : 'not-allowed',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.4rem'
                                          }}
                                          onMouseEnter={(e) => {
                                            if (row.isSaved && !loading) {
                                              e.currentTarget.style.backgroundColor = '#218838';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(40, 167, 69, 0.3)';
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = (row.isSaved && !loading) ? '#28a745' : '#e9ecef';
                                            e.currentTarget.style.boxShadow = 'none';
                                          }}
                                        >
                                          <span style={{fontSize: '0.8rem'}}>💾</span>
                                          Save
                                        </button>

                                        
                                      )}

                                      {/* REMARKS TOOLTIP - Shows on entire row hover */}
                                      {row.remarksofcentres && (
                                        <div 
                                          data-remarks-tooltip="true"
                                          style={{
                                            position: 'absolute',
                                            top: '125%',
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            backgroundColor: '#fff3cd',
                                            color: '#856404',
                                            padding: '0.4rem 0.6rem',
                                            borderRadius: '4px',
                                            fontSize: '0.65rem',
                                            fontWeight: '500',
                                            border: '1px solid #ffeeba',
                                            maxWidth: '200px',
                                            wordBreak: 'break-word',
                                            textAlign: 'center',
                                            lineHeight: '1.3',
                                            zIndex: 1000,
                                            whiteSpace: 'normal',
                                            opacity: 0,
                                            visibility: 'hidden',
                                            pointerEvents: 'none',
                                            transition: 'all 0.2s ease',
                                            boxShadow: '0 4px 8px rgba(0,0,0,0.1)'
                                          }}
                                        >
                                          📝 {row.remarksofcentres}
                                        </div>
                                      )}
                                    </div>
                                  ) : (status === 'T04' || status === 'T07') ? (
                                    // ✅ APPROVED/SANCTIONED: Show badge only
                                    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%'}}>
                                      <div 
                                        style={{
                                          backgroundColor: '#28a745',
                                          color: 'white',
                                          padding: '0.4rem 0.8rem',
                                          borderRadius: '6px',
                                          fontSize: '0.7rem',
                                          fontWeight: '700',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: '0.4rem',
                                          boxShadow: '0 2px 6px rgba(40, 167, 69, 0.3)',
                                          whiteSpace: 'nowrap'
                                        }}
                                        title={status === 'T07' ? 'Sanctioned by Management' : 'Approved'}
                                      >
                                        <span style={{fontSize: '0.8rem'}}>✅</span>
                                        {status === 'T07' ? 'Sanctioned' : 'Approved'}
                                      </div>
                                    </div>
                                  ) : (
                                    // 📝 DRAFT/RESUBMIT: Show action buttons
                                    <div style={{display: 'flex', gap: '0.2rem', justifyContent: 'center', alignItems: 'center', flexWrap: 'nowrap', width: '100%', overflow: 'hidden', position: 'relative'}}>
                                      {/* APR ROLE: Show Approve All/Reject All buttons for T02 status */}
                                      {status === 'T02' && userRole === 'APR' && (
                                        <>
                                          {/* APPROVE ALL BUTTON */}
                                          <button 
                                            className="btn btn-sm"
                                            onClick={() => {
                                              Swal.fire({
                                                title: 'Approve All?',
                                                text: 'This will approve all targets for this centre and financial year.',
                                                icon: 'question',
                                                showCancelButton: true,
                                                confirmButtonColor: '#28a745',
                                                cancelButtonColor: '#6c757d',
                                                confirmButtonText: 'Yes, Approve',
                                                cancelButtonText: 'Cancel'
                                              }).then((result) => {
                                                if (result.isConfirmed) {
                                                  approveAllTargets();
                                                }
                                              });
                                            }}
                                            disabled={loading}
                                            title="Approve all submitted targets"
                                            style={{
                                              fontSize: '0.7rem',
                                              padding: '0.35rem 0.6rem',
                                              minWidth: '70px',
                                              flex: '0 0 auto',
                                              backgroundColor: '#28a745',
                                              color: 'white',
                                              border: 'none',
                                              borderRadius: '4px',
                                              cursor: 'pointer',
                                              transition: 'all 0.2s ease',
                                              fontWeight: '600',
                                              whiteSpace: 'nowrap'
                                            }}
                                            onMouseEnter={(e) => {
                                              e.currentTarget.style.backgroundColor = '#20c997';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(40, 167, 69, 0.3)';
                                            }}
                                            onMouseLeave={(e) => {
                                              e.currentTarget.style.backgroundColor = '#28a745';
                                              e.currentTarget.style.boxShadow = 'none';
                                            }}
                                          >
                                            ✅ Approve All
                                          </button>

                                          {/* REJECT ALL BUTTON */}
                                          <button 
                                            className="btn btn-sm"
                                            onClick={() => {
                                              Swal.fire({
                                                title: 'Reject All?',
                                                text: 'This will reject all targets for this centre and financial year.',
                                                icon: 'question',
                                                showCancelButton: true,
                                                confirmButtonColor: '#dc3545',
                                                cancelButtonColor: '#6c757d',
                                                confirmButtonText: 'Yes, Reject',
                                                cancelButtonText: 'Cancel'
                                              }).then((result) => {
                                                if (result.isConfirmed) {
                                                  rejectAllTargets();
                                                }
                                              });
                                            }}
                                            disabled={loading}
                                            title="Reject all submitted targets"
                                            style={{
                                              fontSize: '0.7rem',
                                              padding: '0.35rem 0.6rem',
                                              minWidth: '70px',
                                              flex: '0 0 auto',
                                              backgroundColor: '#dc3545',
                                              color: 'white',
                                              border: 'none',
                                              borderRadius: '4px',
                                              cursor: 'pointer',
                                              transition: 'all 0.2s ease',
                                              fontWeight: '600',
                                              whiteSpace: 'nowrap'
                                            }}
                                            onMouseEnter={(e) => {
                                              e.currentTarget.style.backgroundColor = '#c82333';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(220, 53, 69, 0.3)';
                                            }}
                                            onMouseLeave={(e) => {
                                              e.currentTarget.style.backgroundColor = '#dc3545';
                                              e.currentTarget.style.boxShadow = 'none';
                                            }}
                                          >
                                            ❌ Reject All
                                          </button>
                                        </>
                                      )}
                                      
                                      {/* NON-APR ROLE: Show Submitted button for T02 status */}
                                      {status === 'T02' && userRole !== 'APR' && (
                                        <button 
                                          className="btn btn-sm"
                                          disabled={true}
                                          title="Entry submitted for approval - Read-only"
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.5rem',
                                            minWidth: '60px',
                                            flex: '0 0 auto',
                                            backgroundColor: '#ff9800',
                                            border: '1px solid #ff8c00',
                                            color: 'white',
                                            borderRadius: '4px',
                                            cursor: 'default',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600',
                                            whiteSpace: 'nowrap',
                                            boxShadow: '0 2px 4px rgba(255, 152, 0, 0.3)'
                                          }}
                                        >
                                          🔒 Submitted
                                        </button>
                                      )}
                                      
                                      
                                      {/* SAVE BUTTON - For T01 and T03 status */}
                                      {status !== 'T02' && status !== 'T03' && (
                                        <button 
                                          className="btn btn-sm"
                                          onClick={() => saveRow(row)}
                                          disabled={!row.isEditing || loading}
                                          title="Save changes"
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.35rem',
                                            minWidth: '24px',
                                            flex: '0 0 auto',
                                            backgroundColor: row.isEditing ? '#28a745' : '#e9ecef',
                                            border: 'none',
                                            color: row.isEditing ? 'white' : '#999',
                                            borderRadius: '4px',
                                            cursor: row.isEditing ? 'pointer' : 'not-allowed',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600'
                                          }}
                                          onMouseEnter={(e) => {
                                            if (row.isEditing) {
                                              e.currentTarget.style.backgroundColor = '#20c997';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(40, 167, 69, 0.3)';
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = row.isEditing ? '#28a745' : '#e9ecef';
                                            e.currentTarget.style.boxShadow = 'none';
                                          }}
                                        >
                                          {loading ? (
                                            <Loader size={10} className="spinner-border spinner-border-sm" />
                                          ) : (
                                            <CheckCircle size={11} />
                                          )}
                                        </button>
                                      )}

                                      {/* RE-SUBMIT BUTTON - Only for T03 status (Rejected rows) when in EDIT mode */}
                                      {status === 'T03' && row.isEditing && (
                                        <button 
                                          className="btn btn-sm"
                                          onClick={() => resubmitRejectedRow(row)}
                                          disabled={!row.hasChanges || loading}
                                          title={!row.hasChanges ? "Make changes to enable resubmit" : "Resubmit for approval"}
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.35rem',
                                            minWidth: '24px',
                                            flex: '0 0 auto',
                                            backgroundColor: (row.hasChanges && !loading) ? '#ff6600' : '#e9ecef',
                                            border: 'none',
                                            color: (row.hasChanges && !loading) ? 'white' : '#999',
                                            borderRadius: '4px',
                                            cursor: (row.hasChanges && !loading) ? 'pointer' : 'not-allowed',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600',
                                            boxShadow: (row.hasChanges && !loading) ? '0 2px 4px rgba(255, 102, 0, 0.3)' : 'none',
                                            opacity: !row.hasChanges ? 0.6 : 1
                                          }}
                                          onMouseEnter={(e) => {
                                            if (row.hasChanges && !loading) {
                                              e.currentTarget.style.backgroundColor = '#ff5500';
                                              e.currentTarget.style.boxShadow = '0 4px 8px rgba(255, 102, 0, 0.5)';
                                              e.currentTarget.style.transform = 'translateY(-1px)';
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            if (row.hasChanges && !loading) {
                                              e.currentTarget.style.backgroundColor = '#ff6600';
                                              e.currentTarget.style.boxShadow = '0 2px 4px rgba(255, 102, 0, 0.3)';
                                              e.currentTarget.style.transform = 'translateY(0)';
                                            }
                                          }}
                                        >
                                          {loading ? (
                                            <Loader size={10} className="spinner-border spinner-border-sm" />
                                          ) : (
                                            <UploadCloud size={11} />
                                          )}
                                        </button>
                                      )}
                                      
                                      {/* ADD ENTRY BUTTON - Only show after row is saved on the LAST SAVED row, and NO unsaved rows exist */}
                                      {row.multipleEntries && row.isSaved && getLastRowForObjective(row.objectCode)?.id === row.id && !row.isEditing && !hasUnsavedRowForObjective(row.objectCode) && (
                                        <button 
                                          className="btn btn-sm"
                                          onClick={() => addNewEntryForObjective(row.objectCode)}
                                          disabled={loading || isFormSubmitted}
                                          title={isFormSubmitted ? "Form is locked - Cannot add entries" : "Add new entry"}
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.4rem',
                                            minWidth: '28px',
                                            flex: '0 0 auto',
                                            fontWeight: '700',
                                            background: isFormSubmitted ? '#ccc' : 'linear-gradient(135deg, #28a745 0%, #20c997 100%)',
                                            color: isFormSubmitted ? '#666' : 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            boxShadow: isFormSubmitted ? 'none' : '0 2px 8px rgba(40, 167, 69, 0.4)',
                                            animation: isFormSubmitted ? 'none' : 'pulse 2s infinite',
                                            cursor: isFormSubmitted ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.2s ease'
                                          }}
                                          onMouseEnter={(e) => {
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(40, 167, 69, 0.6)';
                                            e.currentTarget.style.transform = 'translateY(-1px)';
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.boxShadow = '0 2px 8px rgba(40, 167, 69, 0.4)';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                          }}
                                        >
                                          <Plus size={11} />
                                        </button>
                                      )}
                                      
                                      {/* EDIT BUTTON - DISABLED FOR 11A AND REJECTED ROWS (T03) BY APPROVER */}
                                      {row.objectCode !== '11A' && (
                                        <button 
                                          className="btn btn-sm"
                                          onClick={() => requestEditRow(row.id)}
                                          disabled={!row.isSaved || row.isEditing || loading || areButtonsDisabled(status) || (status === 'T03' && userRole === 'APR')}
                                          title={(status === 'T03' && userRole === 'APR') ? `Cannot edit - This row was rejected by approver. Resubmit using the Status section button below.` : areButtonsDisabled(status) ? `Cannot edit - ${getRowStatusInfo(status).description}` : "Edit this entry"}
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.35rem',
                                            minWidth: '24px',
                                            flex: '0 0 auto',
                                            backgroundColor: (row.isSaved && !row.isEditing && !areButtonsDisabled(status) && !(status === 'T03' && userRole === 'APR')) ? '#0066cc' : '#e9ecef',
                                            color: (row.isSaved && !row.isEditing && !areButtonsDisabled(status) && !(status === 'T03' && userRole === 'APR')) ? 'white' : '#999',
                                            border: 'none',
                                            // borderRadius: '4px',
                                            cursor: (row.isSaved && !row.isEditing && !areButtonsDisabled(status) && !(status === 'T03' && userRole === 'APR')) ? 'pointer' : 'not-allowed',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600',
                                            opacity: (areButtonsDisabled(status) || (status === 'T03' && userRole === 'APR')) ? 0.6 : 1
                                          }}
                                          onMouseEnter={(e) => {
                                            const isEditableAndEnabled = row.isSaved && !row.isEditing && !areButtonsDisabled(status) && !(status === 'T03' && userRole === 'APR');
                                            if (isEditableAndEnabled) {
                                              e.currentTarget.style.backgroundColor = '#004da3';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(0, 102, 204, 0.3)';
                                            }
                                            // Highlight row on hover if rejected
                                            if (status === 'T03' && row.remarksofcentres) {
                                              e.currentTarget.closest('tr').style.backgroundColor = '#ffe6e6';
                                              e.currentTarget.closest('tr').style.transition = 'background-color 0.2s ease';
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            const isEditableAndEnabled = row.isSaved && !row.isEditing && !areButtonsDisabled(status) && !(status === 'T03' && userRole === 'APR');
                                            e.currentTarget.style.backgroundColor = isEditableAndEnabled ? '#0066cc' : '#e9ecef';
                                            e.currentTarget.style.boxShadow = 'none';
                                            // Remove row highlight
                                            if (status === 'T03' && row.remarksofcentres) {
                                              e.currentTarget.closest('tr').style.backgroundColor = 'transparent';
                                            }
                                          }}
                                        >
                                          <Edit size={10} />
                                        </button>
                                      )}
                                      
                                      {/* REJECTION REMARKS TOOLTIP - Shows on hover if row was rejected */}
                                      {status === 'T03' && row.remarksofcentres && (
                                        <div style={{
                                          position: 'absolute',
                                          bottom: '105%',
                                          left: '50%',
                                          transform: 'translateX(-50%)',
                                          marginBottom: '4px',
                                          backgroundColor: '#dc3545',
                                          color: 'white',
                                          padding: '8px 12px',
                                          borderRadius: '4px',
                                          fontSize: '0.75rem',
                                          zIndex: 1000,
                                          whiteSpace: 'normal',
                                          maxWidth: '250px',
                                          opacity: 0,
                                          pointerEvents: 'none',
                                          transition: 'opacity 0.2s ease',
                                          boxShadow: '0 2px 8px rgba(220, 53, 69, 0.3)'
                                        }} 
                                        onMouseEnter={(e) => {e.style.opacity = '1'; e.style.pointerEvents = 'auto';}}
                                        onMouseLeave={(e) => {e.style.opacity = '0'; e.style.pointerEvents = 'none';}}
                                        >
                                          <div style={{fontWeight: '600', marginBottom: '4px'}}>📋 Rejection Remarks:</div>
                                          {row.remarksofcentres}
                                          <div style={{
                                            position: 'absolute',
                                            bottom: '-6px',
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            width: '0',
                                            height: '0',
                                            borderLeft: '6px solid transparent',
                                            borderRight: '6px solid transparent',
                                            borderTop: '6px solid #dc3545'
                                          }}></div>
                                        </div>
                                      )}
                                      
                                      {/* CLEAR BUTTON - For SINGLE-ENTRY objectives (multipleentries = 'No') */}
                                      {!row.multipleEntries && row.isSaved && (
                                        <button 
                                          className="btn btn-sm"
                                          onClick={() => clearRowValues(row.id)}
                                          disabled={loading || areButtonsDisabled(status)}
                                          title={areButtonsDisabled(status) ? `Cannot clear - ${getRowStatusInfo(status).description}` : "Clear all values"}
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.35rem',
                                            minWidth: '24px',
                                            flex: '0 0 auto',
                                            backgroundColor: !areButtonsDisabled(status) ? '#ffc107' : '#e9ecef',
                                            color: !areButtonsDisabled(status) ? '#333' : '#999',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: !areButtonsDisabled(status) ? 'pointer' : 'not-allowed',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600',
                                            opacity: areButtonsDisabled(status) ? 0.6 : 1
                                          }}
                                          onMouseEnter={(e) => {
                                            if (!areButtonsDisabled(status)) {
                                              e.currentTarget.style.backgroundColor = '#ffb300';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(255, 193, 7, 0.5)';
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = !areButtonsDisabled(status) ? '#ffc107' : '#e9ecef';
                                            e.currentTarget.style.boxShadow = 'none';
                                          }}
                                        >
                                          <RotateCcw size={10} />
                                        </button>
                                      )}
                                      
                                      {/* DELETE BUTTON - For ALL rows of Multi-Entry Objectives (NEW unsaved rows AND saved rows) */}
                                      {row.multipleEntries && (
                                        <button 
                                          className="btn btn-sm"
                                          onClick={() => requestDeleteRow(row.id)}
                                          disabled={loading || (row.isSaved && areButtonsDisabled(status))}
                                          title={!row.isSaved ? "Delete this fresh entry" : areButtonsDisabled(status) ? `Cannot delete - ${getRowStatusInfo(status).description}` : "Delete this saved entry"}
                                          style={{
                                            fontSize: '0.65rem',
                                            padding: '0.25rem 0.35rem',
                                            minWidth: '24px',
                                            flex: '0 0 auto',
                                            backgroundColor: (loading || (row.isSaved && areButtonsDisabled(status))) ? '#e9ecef' : '#dc3545',
                                            color: (loading || (row.isSaved && areButtonsDisabled(status))) ? '#999' : 'white',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: (loading || (row.isSaved && areButtonsDisabled(status))) ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.2s ease',
                                            fontWeight: '600',
                                            opacity: (loading || (row.isSaved && areButtonsDisabled(status))) ? 0.6 : 1
                                          }}
                                          onMouseEnter={(e) => {
                                            if (!loading && !(row.isSaved && areButtonsDisabled(status))) {
                                              e.currentTarget.style.backgroundColor = '#bb2d3b';
                                              e.currentTarget.style.boxShadow = '0 2px 6px rgba(220, 53, 69, 0.3)';
                                            }
                                          }}
                                          onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = (loading || (row.isSaved && areButtonsDisabled(status))) ? '#e9ecef' : '#dc3545';
                                            e.currentTarget.style.boxShadow = 'none';
                                          }}
                                        >
                                          <Trash2 size={10} />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </td>
                              </tr>

                              {/* ROW 2 DELETED: All content merged into single row */}
                            </React.Fragment>
                            );
                          })}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
        );
      })()}
      {showActionModal && (
        <div className="modal d-block" style={{backgroundColor: 'rgba(0, 0, 0, 0.5)'}}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5 className="modal-title">Create New Action for Objective {newActionObjective}</h5>
                <button 
                  type="button" 
                  className="btn-close btn-close-white" 
                  onClick={() => {
                    setShowActionModal(false);
                    setNewActionForm({ actiondescription: '', actionname: '' });
                  }}
                />
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-bold">Action Description *</label>
                  <textarea 
                    className="form-control"
                    placeholder="e.g., Conduct quarterly training session"
                    rows="3"
                    value={newActionForm.actiondescription}
                    onChange={(e) => setNewActionForm({...newActionForm, actiondescription: e.target.value})}
                  />
                  <small className="text-muted">Detailed description (required)</small>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">Action Name (Optional)</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="Short name for display"
                    value={newActionForm.actionname}
                    onChange={(e) => setNewActionForm({...newActionForm, actionname: e.target.value})}
                  />
                  <small className="text-muted">If left blank, description will be used</small>
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowActionModal(false);
                    setNewActionForm({ actiondescription: '', actionname: '' });
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== 032X SUCCESS INDICATOR MODAL ===== */}
      {showSI032XModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            padding: '2rem',
            width: '90%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <div style={{marginBottom: '1.5rem'}}>
              <h5 style={{marginBottom: '1rem', fontWeight: '600', color: '#333'}}>Create New Success Indicator</h5>
              
              {/* SI Description Input */}
              <div style={{marginBottom: '1.2rem'}}>
                <label style={{display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', fontWeight: '500'}}>
                  Success Indicator Description <span style={{color: '#dc3545'}}>*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter SI description"
                  value={si032XModalData.description}
                  onChange={(e) => setSI032XModalData({...si032XModalData, description: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    fontSize: '0.9rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              {/* Type Dropdown */}
              <div style={{marginBottom: '1.2rem'}}>
                <label style={{display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', fontWeight: '500'}}>
                  Type (⚖️) <span style={{color: '#dc3545'}}>*</span>
                </label>
                <select
                  value={si032XModalData.type}
                  onChange={(e) => setSI032XModalData({...si032XModalData, type: e.target.value, weight: ''})}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    fontSize: '0.9rem',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select Type</option>
                  {unitDatatypes.map(type => (
                    <option key={type.unitdatatypecode} value={type.unitdatatypecode}>
                      {type.unitdatatypecodedescription}
                    </option>
                  ))}
                </select>
              </div>

              {/* Weight Input - Dynamic based on Type */}
              <div style={{marginBottom: '1.2rem'}}>
                <label style={{display: 'block', marginBottom: '0.4rem', fontSize: '0.9rem', fontWeight: '500'}}>
                  Weight <span style={{color: '#dc3545'}}>*</span>
                  {si032XModalData.type && (
                    <span style={{fontSize: '0.8rem', color: '#666', marginLeft: '0.4rem'}}>
                      ({unitDatatypes.find(t => t.unitdatatypecode === si032XModalData.type)?.unitdatatypecodedescription})
                    </span>
                  )}
                </label>
                
                {/* 🔍 Determine weight input type based on selected type */}
                {si032XModalData.type && (() => {
                  const selectedType = unitDatatypes.find(t => t.unitdatatypecode === si032XModalData.type);
                  const typeDesc = selectedType?.unitdatatypecodedescription?.toLowerCase() || '';
                  
                  // Date type: show date picker
                  if (typeDesc.includes('date')) {
                    return (
                      <input
                        type="date"
                        value={si032XModalData.weight}
                        onChange={(e) => setSI032XModalData({...si032XModalData, weight: e.target.value})}
                        style={{
                          width: '100%',
                          padding: '0.6rem',
                          fontSize: '0.9rem',
                          border: '1px solid #ddd',
                          borderRadius: '4px',
                          fontFamily: 'inherit'
                        }}
                      />
                    );
                  }
                  
                  // Number/Percentage: show number input
                  return (
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Enter weight"
                      value={si032XModalData.weight}
                      onChange={(e) => setSI032XModalData({...si032XModalData, weight: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '0.6rem',
                        fontSize: '0.9rem',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        fontFamily: 'inherit'
                      }}
                    />
                  );
                })()}
                
                {!si032XModalData.type && (
                  <input
                    type="text"
                    placeholder="Select Type first"
                    disabled
                    style={{
                      width: '100%',
                      padding: '0.6rem',
                      fontSize: '0.9rem',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      fontFamily: 'inherit',
                      backgroundColor: '#f0f0f0',
                      cursor: 'not-allowed',
                      opacity: 0.6
                    }}
                  />
                )}
              </div>
            </div>

            {/* Modal Buttons */}
            <div style={{display: 'flex', gap: '0.8rem', justifyContent: 'flex-end'}}>
              <button
                onClick={() => {
                  setShowSI032XModal(false);
                  setSI032XModalData({rowId: null, objectCode: null, actionCode: null, description: '', type: '', weight: ''});
                }}
                style={{
                  padding: '0.5rem 1.2rem',
                  fontSize: '0.9rem',
                  backgroundColor: '#f0f0f0',
                  color: '#333',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSave032XSI()}
                style={{
                  padding: '0.5rem 1.2rem',
                  fontSize: '0.9rem',
                  backgroundColor: '#0066cc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                Create SI
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OperationsTargetSettingPage;