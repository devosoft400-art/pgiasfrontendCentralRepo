// API Configuration - Centralized API base URL and settings
import { config } from '../config/config.js';

// All API calls go through the local nginx proxy (same origin)
// This avoids CORS issues by using the relative path
// Nginx then forwards to the actual backend
const API_BASE_URL = '/api';

export { API_BASE_URL };

export const API_ENDPOINTS = {
  // Objectives
  OBJECTIVES: `${API_BASE_URL}/objectives`,
  OBJECTIVES_WEIGHTS: `${API_BASE_URL}/objectives/getWeights`,

  // Actions
  ACTIONS: `${API_BASE_URL}/actions`,
  ACTIONS_BY_OBJECTIVE: `${API_BASE_URL}/actions/objective`,
  ACTIONS_AUTO: `${API_BASE_URL}/actions/auto`,

  // Success Indicators
  SUCCESS_INDICATORS_BASE: `${API_BASE_URL}/successindicator`,
  SUCCESS_INDICATORS: `${API_BASE_URL}/successindicator/success`,
  SUCCESS_INDICATOR_WEIGHT: `${API_BASE_URL}/successindicator/weight`,
  SUCCESS_INDICATOR_NEXT_CODE: `${API_BASE_URL}/successindicator/generateCode`,
  SUCCESS_INDICATOR_CHECK_DUPLICATE: `${API_BASE_URL}/successindicator/checkDuplicate`,

  // Centres
  CENTRES: `${API_BASE_URL}/centres`,

  // Unit Datatypes
  UNIT_DATATYPES: `${API_BASE_URL}/unit-datatypes`,

  // Stages
  STAGES: `${API_BASE_URL}/stages`,
  STAGES_BY_FINANCIAL_YEAR: `${API_BASE_URL}/stages/financial-year`,

  // Targets
  TARGETS: `${API_BASE_URL}/targets`,
  TARGETS_GET: `${API_BASE_URL}/targets/gettargets`,
  TARGETS_DELETE: `${API_BASE_URL}/targets/delete`,
  TARGETS_BY_ID: `${API_BASE_URL}/targets/by-id`,
  TARGETS_MINIMUM_WEIGHT: `${API_BASE_URL}/targets/minimum-weight`,
  TARGETS_UPDATE: `${API_BASE_URL}/targets/update`,
  TARGETS_UPDATE_BY_ID: `${API_BASE_URL}/targets`,  // PATCH endpoint with path variables
  TARGETS_RESUBMIT: `${API_BASE_URL}/targets/resubmit`,
  TARGETS_APPROVE: `${API_BASE_URL}/targets/approve`,
  TARGETS_REJECT: `${API_BASE_URL}/targets/reject`,
  TARGETS_SANCTION: `${API_BASE_URL}/targets/sanction`,
  TARGETS_CLARIFY: `${API_BASE_URL}/targets/clarify`,
  TARGETS_FORWARD: `${API_BASE_URL}/targets/forward`,
  TARGETS_APPROVE_ALL: `${API_BASE_URL}/targets/approveall`,
  TARGETS_SANCTION_ALL: `${API_BASE_URL}/targets/sanctionall`,
  TARGETS_FORWARD_ALL: `${API_BASE_URL}/targets/forwardall`,
  TARGETS_SUBMIT_ALL: `${API_BASE_URL}/targets/submitall`,
  // User Roles
  USER_ROLES: `${API_BASE_URL}/userroles/login`,

  // Screens
  SCREENS: `${API_BASE_URL}/screens`
};

export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE'
};

export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json'
};

// Generic fetch wrapper with error handling
export const fetchAPI = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      headers: DEFAULT_HEADERS,
      ...options
    });

    if (!response.ok) {
      let errorMessage = `HTTP Error: ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (e) {
        const errorText = await response.text();
        if (errorText) errorMessage = errorText;
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    console.error(`❌ API Error (${url}):`, error.message);
    throw error;
  }
};
