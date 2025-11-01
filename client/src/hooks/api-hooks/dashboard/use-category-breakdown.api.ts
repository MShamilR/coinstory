import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { CategoryBreakdown } from "@/types/dashboard";

const fetchCategoryBreakdown = async (
  startDate: string,
  endDate: string
): Promise<CategoryBreakdown[]> => {
  const { data } = await privateApi.get<TApiResponse<CategoryBreakdown[]>>(
    "/api/v1.0/dashboard/category-breakdown",
    {
      params: { startDate, endDate },
    }
  );
  return data.data || [];
};

export const useCategoryBreakdown = (
  startDate: string,
  endDate: string,
  queryConfig?: UseQueryOptions<CategoryBreakdown[]>
) => {
  return useQuery({
    queryKey: ["dashboard", "category-breakdown", startDate, endDate],
    queryFn: () => fetchCategoryBreakdown(startDate, endDate),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};
