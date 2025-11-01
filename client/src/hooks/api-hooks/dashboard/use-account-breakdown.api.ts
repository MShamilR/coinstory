import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { AccountBreakdown } from "@/types/dashboard";

const fetchAccountBreakdown = async (
  startDate: string,
  endDate: string
): Promise<AccountBreakdown[]> => {
  const { data } = await privateApi.get<TApiResponse<AccountBreakdown[]>>(
    "/api/v1.0/dashboard/account-breakdown",
    {
      params: { startDate, endDate },
    }
  );
  return data.data || [];
};

export const useAccountBreakdown = (
  startDate: string,
  endDate: string,
  queryConfig?: UseQueryOptions<AccountBreakdown[]>
) => {
  return useQuery({
    queryKey: ["dashboard", "account-breakdown", startDate, endDate],
    queryFn: () => fetchAccountBreakdown(startDate, endDate),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};
