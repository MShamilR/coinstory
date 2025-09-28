export type TCost = {
  id: number;
  date: string;
  category: string;
  amount: number;
  description: string;
  createdAt: string;
  updatedAt: string;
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
};

export type TCostsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};