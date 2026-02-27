// Configuration file for the application
// Reads from .env file or uses defaults
// Update .env file to change configuration without modifying code

const getApiBaseURL = () => {
  // IMPORTANT: Make API calls through local nginx proxy (same origin)
  // This avoids CORS issues and uses the proxy configured in nginx.conf
  
  // Development: Use relative path so browser makes requests to localhost:3000 (or dev server)
  // Production: Use relative path so browser makes requests through nginx proxy
  
  // If explicitly set in environment, use it
  if (import.meta.env.VITE_APP_API_BASE_URL) {
    return import.meta.env.VITE_APP_API_BASE_URL;
  }
  
  // Default: Use relative path (same-origin policy - no CORS needed)
  // This will route through nginx proxy which forwards to gateway:8071
  return '';  // Empty string = use current origin (localhost or domain)
};

export const config = {
  // Backend API Configuration
  api: {
    baseURL: getApiBaseURL(),
    timeout: parseInt(import.meta.env.VITE_APP_API_TIMEOUT) || 30000, // 30 seconds
    
    // Endpoints
    endpoints: {
      roles: '/api/roles',
      userRoles: '/api/userroles',
      users: '/api/users',
      login: '/api/auth/login',
      centers: '/api/centres',
      objectives: '/api/objectives',
      actions: '/api/actions',
      successIndicators: '/api/successindicator'
    }
  },

  // Authentication Configuration
  auth: {
    tokenKey: 'pgias_token',
    userKey: 'pgias_user',
    tokenType: 'Bearer'
  },

  // Application Configuration
  app: {
    name: import.meta.env.VITE_APP_NAME || 'PGIAS',
    version: '1.0.0',
    theme: 'light',
    environment: import.meta.env.VITE_APP_ENV || 'development'
  },

  // Page Configuration
  pages: {
    itemsPerPage: 10,
    searchDebounceTime: 300
  },

  // Role Configuration
  roles: {
    admin: 'ADM',
    approver: 'APP',
    sanctioner: 'SAN',
    reviewer: 'REV',
    user: 'USR'
  }
};

// Export helper function to get full API URL
export const getApiUrl = (endpoint) => {
  return `${config.api.baseURL}${endpoint}`;
};

// Export function to get endpoint by name
export const getEndpoint = (name) => {
  return config.api.endpoints[name] || null;
};
