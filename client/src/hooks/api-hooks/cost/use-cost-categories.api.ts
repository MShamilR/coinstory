import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

const fetchCostCategories = async (): Promise<string[]> => {
  const { data } = await privateApi.get<TApiResponse<string[]>>(
    "/api/v1.0/costs/categories"
  );
  return data.data || [];
};

export const useCostCategories = () => {
  return useQuery({
    queryKey: ["cost-categories"],
    queryFn: fetchCostCategories,
    staleTime: 30 * 60 * 1000, // 30 minutes - categories don't change often
  });
};
