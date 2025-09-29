import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

export interface ProductSuggestion {
  name: string;
  internalCode: string;
  unitPriceAtPurchase: string;
  unitPriceAtSale: string;
  unitProfit: string;
}

// API call
const searchProductsApi = async (
  query: string
): Promise<ProductSuggestion[]> => {
  if (!query || query.length < 2) {
    return [];
  }

  const response = await privateApi.get(
    `/api/v1.0/orders/search-products?query=${encodeURIComponent(query)}`
  );
  return response.data.data || [];
};

// Hook
export const useSearchProducts = (query: string) => {
  return useQuery({
    queryKey: ["products", "search", query],
    queryFn: () => searchProductsApi(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};
