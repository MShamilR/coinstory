import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TOrder } from "@/types/order";

// Utility function to check if error is an API error with status
const isApiError = (
  error: unknown
): error is { response: { status: number } } => {
  return !!(
    error &&
    typeof error === "object" &&
    "response" in error &&
    error.response &&
    typeof error.response === "object" &&
    "status" in error.response
  );
};

// Utility function to check if it's a 404 error
const is404Error = (error: unknown): boolean => {
  return isApiError(error) && error.response.status === 404;
};

export type TPaginationParams = {
  page: number;
  limit: number;
};

export type TFilterParams = {
  platform?: string;
  status?: string;
  deliveryPartner?: string;
  search?: string;
  sortBy?: "date" | "orderNumber";
};

export type TOrdersParams = TPaginationParams & TFilterParams;

export type TPaginationResponse = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type TFetchOrdersResponse = {
  data: TOrder[];
  pagination: TPaginationResponse;
};

const fetchOrdersApi = async (
  params: TOrdersParams
): Promise<TFetchOrdersResponse> => {
  try {
    const response = await privateApi.get("/api/v1.0/orders/get-orders", {
      params,
    });
    return response.data.data;
  } catch (error) {
    // Return empty response for 404 errors
    if (is404Error(error)) {
      return {
        data: [],
        pagination: {
          page: params.page,
          limit: params.limit,
          total: 0,
          totalPages: 0,
        },
      };
    }
    throw error;
  }
};

type TUseOrdersOptions = {
  pagination: TPaginationParams;
  filters?: TFilterParams;
  queryConfig?: UseQueryOptions<TFetchOrdersResponse>;
};

export const useOrders = ({
  pagination,
  filters = {},
  queryConfig,
}: TUseOrdersOptions) => {
  const params: TOrdersParams = {
    ...pagination,
    ...filters,
  };

  return useQuery({
    queryKey: ["orders", params],
    queryFn: () => fetchOrdersApi(params),
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: (failureCount, error) => {
      // Don't retry on 404 errors since we handle them gracefully
      if (is404Error(error)) {
        return false;
      }
      return failureCount < 3;
    },
    ...queryConfig,
  });
};
