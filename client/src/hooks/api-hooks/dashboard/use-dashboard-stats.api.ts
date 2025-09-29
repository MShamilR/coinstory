import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

export type TDashboardStats = {
  totalOrders: number;
  unconfirmed: number;
  confirmed: number;
  shipped: number;
  returned: number;
  fakeOrders: number;
  codPending: number;
  dailyProfit: number;
  weeklyProfit: number;
  monthlyProfit: number;
  monthlyGrossProfit: number;
  monthlyCosts: number;
  monthlyNetProfit: number;
};

export type TDashboardStatsParams = {
  startDate: string; // YYYY-MM-DD format
  endDate: string; // YYYY-MM-DD format
};

const fetchDashboardStats = async (params: TDashboardStatsParams): Promise<TDashboardStats | null> => {
    const { data } = await privateApi.get<TApiResponse<TDashboardStats>>(
      "/api/v1.0/dashboard/stats",
      {
        params,
      }
    );
  return data.data || null;
};

export const useDashboardStats = (params: TDashboardStatsParams) => {
  return useQuery({
    queryKey: ["dashboard-stats", params],
    queryFn: () => fetchDashboardStats(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};