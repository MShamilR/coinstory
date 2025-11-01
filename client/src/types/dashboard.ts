export interface DashboardStats {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  totalTransactions: number;
  accountsBalance: number;
  dailyIncome: number;
  dailyExpense: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
}

export interface CategoryBreakdown {
  categoryId: number;
  categoryName: string;
  type: string;
  amount: number;
  transactions: number;
  color?: string;
  icon?: string;
}

export interface AccountBreakdown {
  accountId: number;
  accountName: string;
  accountType: string;
  balance: number;
  currency: string;
  income: number;
  expense: number;
}

export interface DailyTrend {
  date: string;
  day: string;
  income: number;
  expense: number;
  net: number;
}

export interface RecentTransaction {
  id: number;
  type: string;
  amount: number;
  date: string;
  description?: string;
  categoryId: number;
  categoryName: string;
  accountId: number;
  accountName: string;
}
