/**
 * Single source of truth for all routes in the application
 */

export const APP_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  TRANSACTIONS: '/transactions',
  STATISTICS: '/statistics',
  ACCOUNTS: '/accounts',
  PROFILE: '/profile',
} as const;

export const API_ROUTES = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
  },
  ACCOUNTS: {
    BASE: (userId: string) => `/users/${userId}/accounts`,
    BY_ID: (id: string) => `/accounts/${id}`,
  },
  TRANSACTIONS: {
    BASE: (userId: string) => `/users/${userId}/transactions`,
    BY_ID: (id: string) => `/transactions/${id}`,
  },
  BUDGETS: {
    BASE: (userId: string) => `/users/${userId}/budgets`,
    BY_ID: (id: string) => `/budgets/${id}`,
  },
  CATEGORIES: '/categories',
} as const;

export const PUBLIC_PATHS = [APP_ROUTES.LOGIN, APP_ROUTES.SIGNUP];
