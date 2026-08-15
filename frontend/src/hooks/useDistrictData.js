// hooks/useDistrictData.js — Fetches and caches district safety data from the backend
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE = '/api'; // proxied to http://localhost:3001/api via vite


export function useDistrictData() {
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDistricts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/districts`);
      setDistricts(res.data.data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to load district data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDistricts(); }, [fetchDistricts]);

  const recalculateScores = useCallback(async (crimeWeight, healthWeight, disasterWeight) => {
    try {
      const res = await axios.post(`${API_BASE}/score`, { crimeWeight, healthWeight, disasterWeight });
      // Merge recalculated composite scores back into districts
      const scoreMap = Object.fromEntries(res.data.data.map(d => [d.id, d.composite_score]));
      setDistricts(prev => prev.map(d => ({
        ...d,
        composite_score: scoreMap[d.id] ?? d.composite_score,
      })));
    } catch (err) {
      console.error('Score recalculation failed:', err);
    }
  }, []);

  return { districts, loading, error, recalculateScores, refetch: fetchDistricts };
}
