import { useState, useEffect, useCallback } from 'react';
import { Budget } from '../types';
import { apiService } from '../services/apiService';

export function useBudgets(userId: string) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiService.getBudgets(userId);
      setBudgets(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) fetchBudgets();
  }, [userId, fetchBudgets]);

  return { budgets, loading, error, fetchBudgets };
}
