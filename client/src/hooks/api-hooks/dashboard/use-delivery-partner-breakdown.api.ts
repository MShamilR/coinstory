import { useQuery } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

export type TDeliveryPartnerBreakdown = {
  partner: string;
  orders: number;
  revenue: number;
  profit: number;
};

export type TDeliveryPartnerBreakdownParams = {
  startDate: string;
  endDate: string;
};

const fetchDeliveryPartnerBreakdown = async (
  params: TDeliveryPartnerBreakdownParams
): Promise<TDeliveryPartnerBreakdown[]> => {
  const { data } = await privateApi.get<
    TApiResponse<TDeliveryPartnerBreakdown[]>
  >("api/v1.0/dashboard/delivery-partner-breakdown", { params });
  return data.data || [];
};

export const useDeliveryPartnerBreakdown = (
  params: TDeliveryPartnerBreakdownParams
) => {
  return useQuery({
    queryKey: ["delivery-partner-breakdown", params],
    queryFn: () => fetchDeliveryPartnerBreakdown(params),
    staleTime: 5 * 60 * 1000,
  });
};
