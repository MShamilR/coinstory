import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TCostCategory } from "@/types/cost";

export type TCostStats = {
  total: {
    totalAmount: string;
    totalCosts: string;
  };
  byCategory: Array<{
    category: TCostCategory;
    amount: string;
    count: string;
  }>;
};

export type TCostStatsParams = {
  startDate?: string; // YYYY-MM-DD format
  endDate?: string; // YYYY-MM-DD format
};

const fetchCostStats = async (params: TCostStatsParams): Promise<TCostStats | null> => {
  const { data } = await privateApi.get<TApiResponse<TCostStats>>(
    "/api/v1.0/costs/stats",
    {
      params,
    }
  );
  return data.data || null;
};

export const useCostStats = (params: TCostStatsParams) => {
  return useQuery({
    queryKey: ["cost-stats", params],
    queryFn: () => fetchCostStats(params),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });
};