import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

export type TDailyTrend = {
  date: string; // YYYY-MM-DD
  day: string; // Mon, Tue, etc.
  orders: number;
  profit: number;
  revenue: number;
};

export type TDailyTrendsParams = {
  startDate: string;
  endDate: string;
};

const fetchDailyTrends = async (params: TDailyTrendsParams): Promise<TDailyTrend[]> => {
  const { data } = await privateApi.get<TApiResponse<TDailyTrend[]>>(
    "api/v1.0/dashboard/daily-trends",
    { params }
  );
  return data.data || [];
};

export const useDailyTrends = (params: TDailyTrendsParams) => {
  return useQuery({
    queryKey: ["daily-trends", params],
    queryFn: () => fetchDailyTrends(params),
    staleTime: 5 * 60 * 1000,
  });
};