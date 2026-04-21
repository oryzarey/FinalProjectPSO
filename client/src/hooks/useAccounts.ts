// FinalProjectPSO/client/src/hooks/useAccounts.ts
import { useState, useEffect, useCallback } from 'react';
import { Account } from '../types';
import { apiService } from '../services/apiService';

export function useAccounts(userId: string) {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiService.getAccounts(userId);
      setAccounts(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const addAccount = async (data: { name: string; type: string; balance: number }) => {
    try {
      const newAccount = await apiService.createAccount(userId, data);
      setAccounts((prev) => [newAccount, ...prev]);
      return newAccount;
    } catch (err) {
      throw err;
    }
  };

  const deleteAccount = async (accountId: string) => {
    try {
      await apiService.deleteAccount(accountId);
      setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    } catch (err) {
      throw err;
    }
  };

  const updateAccount = async (accountId: string, data: Partial<Account>) => {
    try {
      const updated = await apiService.updateAccount(accountId, data);
      setAccounts((prev) => prev.map((a) => (a.id === accountId ? updated : a)));
      return updated;
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    if (userId) fetchAccounts();
  }, [userId, fetchAccounts]);

  return { accounts, loading, error, fetchAccounts, addAccount, updateAccount, deleteAccount };
}
