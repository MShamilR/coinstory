import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TCost } from "@/types/cost";
import type { TCostsFilters, TCostsPagination } from "@/hooks/action-hooks/cost/use-costs-list.action";

type TUseCostsParams = {
  pagination: {
    page: number;
    limit: number;
  };
  filters: TCostsFilters;
};

type TUseCostsResponse = {
  data: TCost[];
  pagination: TCostsPagination;
};

type TCostsApiResponse = {
  costs: TCost[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const fetchCosts = async (params: TUseCostsParams): Promise<TUseCostsResponse> => {
  const { data } = await privateApi.get<TApiResponse<TCostsApiResponse>>(
    "/api/v1.0/costs",
    {
      params: {
        page: params.pagination.page,
        limit: params.pagination.limit,
        search: params.filters.search || undefined,
        category: params.filters.category || undefined,
        startDate: params.filters.dateFrom || undefined,
        endDate: params.filters.dateTo || undefined,
      },
    }
  );

  const result = data.data || { costs: [], pagination: { page: 1, limit: 25, total: 0, totalPages: 0 } };

  return {
    data: result.costs,
    pagination: result.pagination,
  };
};

export const useCosts = (params: TUseCostsParams) => {
  return useQuery({
    queryKey: ["costs", params],
    queryFn: () => fetchCosts(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};