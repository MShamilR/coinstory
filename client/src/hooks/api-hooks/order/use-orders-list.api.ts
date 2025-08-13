import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TOrder } from "@/types/order";

const fetchOrdersApi = async (): Promise<TFetchOrdersResponse> => {
  const response = await privateApi.get("/orders");
  return response.data.data; // Assuming API wraps the list under `data`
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
    retry: 3,
    ...queryConfig,
  });
};
