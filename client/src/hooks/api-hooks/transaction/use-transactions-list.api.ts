import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type {
  Transaction,
  TransactionsListResponse,
  TransactionFilters,
} from "@/types/transaction";

type UseTransactionsParams = {
  pagination: {
    page: number;
    limit: number;
  };
  filters: TransactionFilters;
};

type UseTransactionsResponse = {
  data: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const fetchTransactions = async (
  params: UseTransactionsParams
): Promise<UseTransactionsResponse> => {
  const { data } = await privateApi.get<
    TApiResponse<TransactionsListResponse>
  >("/api/v1.0/transactions", {
    params: {
      page: params.pagination.page,
      limit: params.pagination.limit,
      search: params.filters.search || undefined,
      type: params.filters.type || undefined,
      categoryId: params.filters.categoryId || undefined,
      accountId: params.filters.accountId || undefined,
      startDate: params.filters.startDate || undefined,
      endDate: params.filters.endDate || undefined,
    },
  });

  const result = data.data || {
    transactions: [],
    pagination: { page: 1, limit: 25, total: 0, totalPages: 0 },
  };

  return {
    data: result.transactions,
    pagination: result.pagination,
  };
};

export const useTransactions = (
  params: UseTransactionsParams,
  queryConfig?: UseQueryOptions<UseTransactionsResponse>
) => {
  return useQuery({
    queryKey: ["transactions", params],
    queryFn: () => fetchTransactions(params),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};
