// FinalProjectPSO/client/src/types/index.ts

export interface User {
  id: string;
  email: string;
  username: string;
  totalBalance: number;
  createdAt: string;
}

export type AccountType = 'Bank' | 'E-Wallet' | 'Cash';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  balance: number;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income' | 'transfer';
}

export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  destinationAccountId?: string | null;
  categoryId: string;
  type: 'expense' | 'income' | 'transfer';
  amount: number;
  date: string;
  description?: string | null;
  createdAt: string;
  categoryName?: string;
  accountName?: string;
  destinationAccountName?: string;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId?: string | null;
  title: string;
  amount: number;
  period: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  endDate: string;
  createdAt: string;
  categoryName?: string;
}
