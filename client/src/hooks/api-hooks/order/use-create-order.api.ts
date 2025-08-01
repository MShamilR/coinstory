import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

export type TOrderProductItem = {
  productId: number;
  quantity: number;
  unitPriceAtPurchase: number;
  note?: string;
};

export type TCreateOrderPayload = {
  orderNumber: string;
  orderDate?: string; // ISO format (e.g., "2024-01-15")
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
  products?: TOrderProductItem[];
};
// API call
const createOrderApi = async (
  data: TCreateOrderPayload
): Promise<{ orderId: number }> => {
  const response = await privateApi.post("/orders/create", data);
  return response.data.data; // Assuming { orderId: 123 } inside `data`
};

// Hook
type TUseCreateOrderOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<{ orderId: number }, Error, TCreateOrderPayload>,
    "mutationFn"
  >;
};

export const useCreateOrder = ({
  mutationConfig,
}: TUseCreateOrderOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: createOrderApi,
  });
};
