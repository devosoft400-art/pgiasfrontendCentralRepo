import { useState, useEffect, useCallback } from 'react';
import { API_ENDPOINTS } from '../services/api.config';

/**
 * Custom hook to fetch and manage stages data
 * Returns list of active stages (regstatus = 'R')
 */
export const useStages = (selectedFY = null) => {
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all active stages
  const fetchAllStages = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(API_ENDPOINTS.STAGES);
      if (!response.ok) {
        throw new Error(`Failed to fetch stages: ${response.status}`);
      }
      const data = await response.json();
      console.log('✅ [STAGES] Fetched active stages:', data);
      setStages(data);
      setError(null);
    } catch (err) {
      console.error('❌ Error fetching stages:', err);
      setError(err.message);
      setStages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch stages for a specific financial year
  const fetchStagesByFinancialYear = useCallback(async (financialyear) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_ENDPOINTS.STAGES_BY_FINANCIAL_YEAR}/${financialyear}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch stages for FY ${financialyear}: ${response.status}`);
      }
      const data = await response.json();
      console.log(`✅ [STAGES] Fetched stages for FY ${financialyear}:`, data);
      setStages(data);
      setError(null);
    } catch (err) {
      console.error(`❌ Error fetching stages for FY ${financialyear}:`, err);
      setError(err.message);
      setStages([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-fetch stages when financial year changes
  useEffect(() => {
    if (selectedFY) {
      fetchStagesByFinancialYear(selectedFY);
    } else {
      fetchAllStages();
    }
  }, [selectedFY, fetchAllStages, fetchStagesByFinancialYear]);

  return {
    stages,
    loading,
    error,
    fetchAllStages,
    fetchStagesByFinancialYear
  };
};
