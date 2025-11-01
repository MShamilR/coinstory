export type CategoryType = "INCOME" | "EXPENSE";

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  color?: string;
  icon?: string;
  isDefault: boolean;
  createdBy?: number;
  createdAt: string;
  creator?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface CreateCategoryRequest {
  name: string;
  type: CategoryType;
  color?: string;
  icon?: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  type?: CategoryType;
  color?: string;
  icon?: string;
}
