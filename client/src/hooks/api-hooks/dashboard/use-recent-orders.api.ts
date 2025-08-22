import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TOrder } from "@/types/order";

export type TRecentOrdersParams = {
  limit?: number;
};

const fetchRecentOrders = async (params: TRecentOrdersParams = {}): Promise<TOrder[]> => {
  const { data } = await privateApi.get<TApiResponse<TOrder[]>>(
    "api/v1.0/dashboard/recent-orders",
    {
      params: {
        limit: params.limit || 5,
      },
    }
  );
  return data.data || [];
};

export const useRecentOrders = (params: TRecentOrdersParams = {}) => {
  return useQuery({
    queryKey: ["recent-orders", params],
    queryFn: () => fetchRecentOrders(params),
    staleTime: 2 * 60 * 1000, // 2 minutes for recent orders
  });
};