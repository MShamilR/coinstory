import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { DashboardStats } from "@/types/dashboard";

const fetchDashboardStats = async (
  startDate: string,
  endDate: string
): Promise<DashboardStats> => {
  const { data } = await privateApi.get<TApiResponse<DashboardStats>>(
    "/api/v1.0/dashboard/stats",
    {
      params: { startDate, endDate },
    }
  );
  return data.data;
};

export const useDashboardStats = (
  startDate: string,
  endDate: string,
  queryConfig?: UseQueryOptions<DashboardStats>
) => {
  return useQuery({
    queryKey: ["dashboard", "stats", startDate, endDate],
    queryFn: () => fetchDashboardStats(startDate, endDate),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};