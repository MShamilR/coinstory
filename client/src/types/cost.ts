export type TCost = {
  id: number;
  date: string;
  category: string;
  amount: number;
  description: string;
  orderId?: number;
  createdAt: string;
  updatedAt: string;
  order?: {
    id: number;
    orderNumber: string;
  };
};

export type TCostCategory = {
  id: number;
  name: string;
  description?: string;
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