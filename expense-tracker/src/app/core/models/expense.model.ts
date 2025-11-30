export interface Expense {
  id: number;
  title: string;
  category: string;
  amount: number;
  date: string; // ISO date string (YYYY-MM-DD)
  note?: string;
  createdAt: string; // ISO timestamp
}

export const EXPENSE_CATEGORIES = [
  'Groceries',
  'Transport',
  'Bills',
  'Entertainment',
  'Shopping',
  'Health',
  'Food & Dining',
  'Travel',
  'Education',
  'Other'
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];

export interface ExpenseSummary {
  totalAllTime: number;
  totalCurrentMonth: number;
  transactionCount: number;
  averageExpense: number;
}

export interface CategoryBreakdown {
  category: string;
  total: number;
  percentage: number;
  count: number;
}

export interface MonthlyTrend {
  month: string; // Format: 'YYYY-MM'
  label: string; // Format: 'MMM YYYY'
  total: number;
}

