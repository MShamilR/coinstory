export interface ITransactionCreateRequest {
  type: "INCOME" | "EXPENSE";
  amount: number;
  date: Date | string;
  categoryId: number;
  accountId: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
}

export interface ITransactionUpdateRequest {
  type?: "INCOME" | "EXPENSE";
  amount?: number;
  date?: Date | string;
  categoryId?: number;
  accountId?: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
}

export interface IAccountCreateRequest {
  name: string;
  type: "CASH" | "BANK" | "CREDIT_CARD" | "DIGITAL_WALLET" | "OTHER";
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
  notes?: string;
}

export interface IAccountUpdateRequest {
  name?: string;
  type?: "CASH" | "BANK" | "CREDIT_CARD" | "DIGITAL_WALLET" | "OTHER";
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
  notes?: string;
}

export interface ICategoryCreateRequest {
  name: string;
  type: "INCOME" | "EXPENSE";
  color?: string;
  icon?: string;
}

export interface ICategoryUpdateRequest {
  name?: string;
  type?: "INCOME" | "EXPENSE";
  color?: string;
  icon?: string;
}
