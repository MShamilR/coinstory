import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

export type TOrderProductItem = {
  productId: number;
  quantity: number;
  unitPriceAtPurchase: number;
  unitPriceAtSale: number;
  unitProfit: number;
  note?: string;
};

export type TOrderStatus =
  | "UNCONFIRMED"
  | "CONFIRMED"
  | "SHIPPED"
  | "RETURNED"
  | "FAKE_ORDER";

export type TPlatform =
  | "FACEBOOK"
  | "FACEBOOK_MARKETPLACE"
  | "INSTAGRAM"
  | "TIKTOK"
  | "SEO"
  | "REFERRAL"
  | "OTHER";

export type TCreateOrderPayload = {
  placedAt?: string;
  createdAt?: string;
  createdBy: string;

  status: TOrderStatus;
  platform: TPlatform;

  products?: TOrderProductItem[];
  collectionAmount?: number;
  deliveryCharge?: number;
  orderTotal?: number;
  profitTotal?: number;

  billImageUrl?: string;

  recipientName?: string;
  recipientPhone?: string;
  recipientAddress?: string;
  recipientCity?: string;
  recipientState?: string;
  recipientZip?: string;
  recipientCountry?: string;
  shippingLabelDetails?: string;

  customerProfileUrl?: string;
  customerName?: string;

  dispatchWeight?: number;
  isCOD: boolean;

  deliveryPartner?: string;
  trackingNumber?: string;

  notes?: string;

  // dimension?: string;
  // codPaid?: boolean;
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
