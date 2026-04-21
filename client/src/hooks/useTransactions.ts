import { useState, useEffect, useCallback } from 'react';
import { Transaction } from '../types';
import { apiService } from '../services/apiService';

export function useTransactions(userId: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const data = await apiService.getTransactions(userId);
      setTransactions(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const income = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const expense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return { 
    transactions, 
    loading, 
    error, 
    fetchTransactions, 
    income, 
    expense,
    total: income - expense 
  };
}
