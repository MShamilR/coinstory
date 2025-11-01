export type TransactionType = "INCOME" | "EXPENSE";

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  date: string;
  categoryId: number;
  accountId: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  category: {
    id: number;
    name: string;
    type: string;
    color?: string;
    icon?: string;
  };
  account: {
    id: number;
    name: string;
    type: string;
    currency: string;
  };
  creator: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface CreateTransactionRequest {
  type: TransactionType;
  amount: number;
  date: string;
  categoryId: number;
  accountId: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
}

export interface UpdateTransactionRequest {
  type?: TransactionType;
  amount?: number;
  date?: string;
  categoryId?: number;
  accountId?: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
}

export interface TransactionsListResponse {
  transactions: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface TransactionFilters {
  search?: string;
  type?: TransactionType;
  categoryId?: number;
  accountId?: number;
  startDate?: string;
  endDate?: string;
}
