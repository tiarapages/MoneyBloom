// ─── Transaction Types ────────────────────────────────────────────────
export interface Transaction {
  id: string;
  userId: string;
  categoryId: string;
  category: Category;
  amount: number;
  description?: string | null;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTransactionInput {
  amount: number;
  categoryId: string;
  description?: string;
  date: string;
}

export interface UpdateTransactionInput {
  amount?: number;
  categoryId?: string;
  description?: string;
  date?: string;
}

// ─── Category Types ───────────────────────────────────────────────────
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

// ─── Budget Types ─────────────────────────────────────────────────────
export interface Budget {
  id: string;
  userId: string;
  amount: number;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetStats {
  budget: number;
  totalExpenses: number;
  remaining: number;
  percentage: number;
}

// ─── User Types ───────────────────────────────────────────────────────
export interface User {
  id: string;
  supabaseId: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  currency: string;
  language: string;
  darkMode: boolean;
  notifEnabled: boolean;
  createdAt: string;
}

// ─── Notification Types ───────────────────────────────────────────────
export interface Notification {
  id: string;
  userId: string;
  message: string;
  type: "info" | "warning" | "danger";
  read: boolean;
  createdAt: string;
}

// ─── Report Types ─────────────────────────────────────────────────────
export type ReportFilter = "today" | "week" | "month" | "custom";

export interface ReportData {
  totalExpenses: number;
  highestCategory: string;
  averageDaily: number;
  budgetRemaining: number;
  transactions: Transaction[];
  categoryBreakdown: { name: string; amount: number; color: string }[];
}

// ─── Chart Types ──────────────────────────────────────────────────────
export interface DailySpending {
  date: string;
  amount: number;
}

export interface MonthlySpending {
  label: string;
  amount: number;
}

export interface CategorySpending {
  name: string;
  amount: number;
  percentage: number;
  color: string;
  icon: string;
}

// ─── API Response Types ───────────────────────────────────────────────
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}
