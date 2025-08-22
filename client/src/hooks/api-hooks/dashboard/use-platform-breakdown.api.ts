import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

export type TPlatformBreakdown = {
  platform: string;
  orders: number;
  revenue: number;
  profit: number;
};

export type TPlatformBreakdownParams = {
  startDate: string;
  endDate: string;
};

const fetchPlatformBreakdown = async (
  params: TPlatformBreakdownParams
): Promise<TPlatformBreakdown[]> => {
  const { data } = await privateApi.get<TApiResponse<TPlatformBreakdown[]>>(
    "api/v1.0/dashboard/platform-breakdown",
    { params }
  );
  return data.data || [];
};

export const usePlatformBreakdown = (params: TPlatformBreakdownParams) => {
  return useQuery({
    queryKey: ["platform-breakdown", params],
    queryFn: () => fetchPlatformBreakdown(params),
    staleTime: 5 * 60 * 1000,
  });
};
