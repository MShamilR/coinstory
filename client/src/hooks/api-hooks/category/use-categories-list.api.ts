import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { Category, CategoryType } from "@/types/category";

const fetchCategories = async (type?: CategoryType): Promise<Category[]> => {
  const { data } = await privateApi.get<TApiResponse<Category[]>>(
    "/api/v1.0/categories",
    {
      params: {
        type: type || undefined,
      },
    }
  );

  return data.data || [];
};

export const useCategories = (
  type?: CategoryType,
  queryConfig?: UseQueryOptions<Category[]>
) => {
  return useQuery({
    queryKey: ["categories", type],
    queryFn: () => fetchCategories(type),
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    ...queryConfig,
  });
};
