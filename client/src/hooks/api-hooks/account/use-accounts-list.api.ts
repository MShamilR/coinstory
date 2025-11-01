import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { Account } from "@/types/account";

const fetchAccounts = async (
  includeInactive: boolean = false
): Promise<Account[]> => {
  const { data } = await privateApi.get<TApiResponse<Account[]>>(
    "/api/v1.0/accounts",
    {
      params: {
        includeInactive: includeInactive ? "true" : "false",
      },
    }
  );

  return data.data || [];
};

export const useAccounts = (
  includeInactive: boolean = false,
  queryConfig?: UseQueryOptions<Account[]>
) => {
  return useQuery({
    queryKey: ["accounts", includeInactive],
    queryFn: () => fetchAccounts(includeInactive),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};
