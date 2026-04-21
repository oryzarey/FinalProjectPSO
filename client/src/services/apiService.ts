// FinalProjectPSO/client/src/services/apiService.ts
import { Account, Transaction, Budget, Category } from '../types';
import { API_ROUTES } from '../routes';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API Request failed');
  }

  return response.status === 204 ? {} as T : response.json();
}

export const apiService = {
  // Accounts
  getAccounts: (userId: string) => 
    fetchApi<Account[]>(API_ROUTES.ACCOUNTS.BASE(userId)),
  
  createAccount: (userId: string, data: any) =>
    fetchApi<Account>(API_ROUTES.ACCOUNTS.BASE(userId), {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateAccount: (accountId: string, data: Partial<Account>) =>
    fetchApi<Account>(API_ROUTES.ACCOUNTS.BY_ID(accountId), {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteAccount: (accountId: string) =>
    fetchApi<void>(API_ROUTES.ACCOUNTS.BY_ID(accountId), { method: 'DELETE' }),

  // Transactions
  getTransactions: (userId: string) =>
    fetchApi<Transaction[]>(API_ROUTES.TRANSACTIONS.BASE(userId)),

  createTransaction: (userId: string, data: any) =>
    fetchApi<Transaction>(API_ROUTES.TRANSACTIONS.BASE(userId), {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteTransaction: (transactionId: string) =>
    fetchApi<void>(API_ROUTES.TRANSACTIONS.BY_ID(transactionId), { method: 'DELETE' }),

  // Budgets
  getBudgets: (userId: string) =>
    fetchApi<Budget[]>(API_ROUTES.BUDGETS.BASE(userId)),

  createBudget: (userId: string, data: any) =>
    fetchApi<Budget>(API_ROUTES.BUDGETS.BASE(userId), {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteBudget: (budgetId: string) =>
    fetchApi<void>(API_ROUTES.BUDGETS.BY_ID(budgetId), { method: 'DELETE' }),

  // Categories
  getCategories: () =>
    fetchApi<Category[]>(API_ROUTES.CATEGORIES),
};
