import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { RecentTransaction } from "@/types/dashboard";

const fetchRecentTransactions = async (
  limit: number = 5
): Promise<RecentTransaction[]> => {
  const { data } = await privateApi.get<TApiResponse<RecentTransaction[]>>(
    "/api/v1.0/dashboard/recent-transactions",
    {
      params: { limit },
    }
  );
  return data.data || [];
};

export const useRecentTransactions = (
  limit: number = 5,
  queryConfig?: UseQueryOptions<RecentTransaction[]>
) => {
  return useQuery({
    queryKey: ["dashboard", "recent-transactions", limit],
    queryFn: () => fetchRecentTransactions(limit),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};
