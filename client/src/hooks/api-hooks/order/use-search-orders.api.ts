import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

export interface OrderSuggestion {
  id: number;
  orderNumber: string;
  customerName: string;
  orderTotal: number;
  status: string;
  platform: string;
}

// API call
const searchOrdersApi = async (query: string): Promise<OrderSuggestion[]> => {
  if (!query || query.length < 2) {
    return [];
  }

  const response = await privateApi.get(
    `/api/v1.0/orders/search?query=${encodeURIComponent(query)}&limit=20`
  );
  return response.data.data || [];
};

// Hook
export const useSearchOrders = (query: string) => {
  return useQuery({
    queryKey: ["orders", "search", query],
    queryFn: () => searchOrdersApi(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};