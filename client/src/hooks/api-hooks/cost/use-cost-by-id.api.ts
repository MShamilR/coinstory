import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TCost } from "@/types/cost";

const fetchCostById = async (id: number): Promise<TCost | null> => {
  const { data } = await privateApi.get<TApiResponse<TCost>>(
    `/api/v1.0/costs/${id}`
  );
  return data.data || null;
};

export const useCostById = (id: number) => {
  return useQuery({
    queryKey: ["cost", id],
    queryFn: () => fetchCostById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
