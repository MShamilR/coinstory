import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TCost } from "@/types/cost";

// Create cost
export type TCreateCostData = {
  date: string;
  category: string;
  amount: number;
  description: string;
};

const createCost = async (costData: TCreateCostData): Promise<TCost> => {
  const { data } = await privateApi.post<TApiResponse<TCost>>(
    "/api/v1.0/costs",
    costData
  );
  return data.data!;
};

// Update cost
export type TUpdateCostData = {
  date?: string;
  category?: string;
  amount?: number;
  description?: string;
};

const updateCost = async (id: number, updates: TUpdateCostData): Promise<TCost> => {
  const { data } = await privateApi.put<TApiResponse<TCost>>(
    `/api/v1.0/costs/${id}`,
    updates
  );
  return data.data!;
};

// Delete cost
const deleteCost = async (id: number): Promise<{ id: number }> => {
  const { data } = await privateApi.delete<TApiResponse<{ id: number }>>(
    `/api/v1.0/costs/${id}`
  );
  return data.data!;
};

// Bulk delete costs
const bulkDeleteCosts = async (ids: number[]): Promise<{ deletedCount: number }> => {
  const { data } = await privateApi.post<TApiResponse<{ deletedCount: number }>>(
    "/api/v1.0/costs/bulk-delete",
    { ids }
  );
  return data.data!;
};

// Export all mutation functions
export const costsMutations = {
  createCost,
  updateCost,
  deleteCost,
  bulkDeleteCosts,
};