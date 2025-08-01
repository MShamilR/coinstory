import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

const fetchOrdersApi = async (): Promise<TFetchOrdersResponse> => {
  const response = await privateApi.get("/orders");
  return response.data.data; // Assuming API wraps the list under `data`
};

export type TOrder = {
  id: number;
  orderNumber: string;
  orderDate?: string;
  status: "unconfirmed" | "confirmed" | "shipped" | "fake-order";
  platform: string;
  billImageUrl?: string;
  customerDetails: string;
  customerUrl?: string;
  customerLinkName?: string;
  weight?: number;
  isCOD: boolean;
  deliveryPartner?: string;
  trackingNumber?: string;
  collectionAmount?: number;
  deliveryCharge?: number;
  productTotal?: number;
  profit?: number;
  codPaid?: boolean;
  notes?: string;
  createdByUserId: number;
  createdAt: string;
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
