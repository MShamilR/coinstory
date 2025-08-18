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

const fetchOrdersApi = async (): Promise<TFetchOrdersResponse> => {
  try {
    const response = await privateApi.get("/orders");
    return response.data.data;
  } catch (error) {
    // Return empty array for 404 errors
    if (is404Error(error)) {
      return [];
    }
    throw error;
  }
};

export type TFetchOrdersResponse = TOrder[];

type TUseOrdersOptions = {
  queryConfig?: UseQueryOptions<TFetchOrdersResponse>;
};

export const useOrders = ({ queryConfig }: TUseOrdersOptions = {}) => {
  return useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrdersApi,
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
