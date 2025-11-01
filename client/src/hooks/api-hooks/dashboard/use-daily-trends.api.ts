import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { DailyTrend } from "@/types/dashboard";

const fetchDailyTrends = async (
  startDate: string,
  endDate: string
): Promise<DailyTrend[]> => {
  const { data } = await privateApi.get<TApiResponse<DailyTrend[]>>(
    "/api/v1.0/dashboard/daily-trends",
    {
      params: { startDate, endDate },
    }
  );
  return data.data || [];
};

export const useDailyTrends = (
  startDate: string,
  endDate: string,
  queryConfig?: UseQueryOptions<DailyTrend[]>
) => {
  return useQuery({
    queryKey: ["dashboard", "daily-trends", startDate, endDate],
    queryFn: () => fetchDailyTrends(startDate, endDate),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};