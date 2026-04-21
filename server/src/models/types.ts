// FinalProjectPSO/server/src/models/types.ts

export interface User {
  id: string;
  email: string;
  username: string;
  totalBalance: number;
  password?: string; // Optional for security on the client side
  createdAt: Date;
  updatedAt: Date;
}

export type AccountType = 'Bank' | 'E-Wallet' | 'Cash';

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  balance: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CategoryType = 'expense' | 'income' | 'transfer';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
}

export type TransactionType = 'expense' | 'income' | 'transfer';

export interface Transaction {
  id: string;
  userId: string;
  accountId: string;
  destinationAccountId?: string | null;
  categoryId: string;
  type: TransactionType;
  amount: number;
  date: Date;
  description?: string | null;
  createdAt: Date;
  categoryName?: string; // For display purposes
  accountName?: string;  // For display purposes
  destinationAccountName?: string; // For transfers
}

export type BudgetPeriod = 'daily' | 'weekly' | 'monthly';

export interface Budget {
  id: string;
  userId: string;
  categoryId?: string | null;
  title: string;
  amount: number;
  period: BudgetPeriod;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
}

// Default categories as defined in the Dart codebase
export const defaultExpenseCategories = [
  'Makanan', 'Transportasi', 'Belanja', 'Utilitas', 'Hiburan', 'Kesehatan', 'Pendidikan', 'Lainnya'
];

export const defaultIncomeCategories = [
  'Gaji', 'Bisnis', 'Freelance', 'Investasi', 'Lainnya'
];
