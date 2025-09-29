export const COST_CATEGORIES = {
  INVENTORY: "INVENTORY",
  MARKETING: "MARKETING",
  SHIPPING: "SHIPPING",
  PACKAGING: "PACKAGING",
  UTILITIES: "UTILITIES",
  RENT: "RENT",
  SALARIES: "SALARIES",
  EQUIPMENT: "EQUIPMENT",
  SOFTWARE: "SOFTWARE",
  MISCELLANEOUS: "MISCELLANEOUS",
} as const;

export type TCostCategory = keyof typeof COST_CATEGORIES;

export type TCost = {
  id: number;
  date: string;
  category: TCostCategory;
  amount: number;
  description: string;
  orderId?: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  order?: {
    id: number;
    orderNumber: string;
  };
};

export type TCostsFilters = {
  category?: TCostCategory;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  orderId?: number;
};

export type TCostsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};