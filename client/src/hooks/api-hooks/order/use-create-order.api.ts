import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

export type TOrderProductItem = {
  id: number;
  name: string;
  internalCode?: string;
  quantity: number;
  unitPriceAtPurchase: number;
  unitPriceAtSale: number;
  unitProfit: number;
};

export const ORDER_STATUSES = {
  UNCONFIRMED: "UNCONFIRMED",
  CONFIRMED: "CONFIRMED",
  SHIPPED: "SHIPPED",
  RETURNED: "RETURNED",
  FAKE_ORDER: "FAKE_ORDER",
} as const;

export type TOrderStatus = keyof typeof ORDER_STATUSES;

export const ORDER_PLATFORMS = {
  FACEBOOK: "FACEBOOK",
  FACEBOOK_MARKETPLACE: "FACEBOOK_MARKETPLACE",
  INSTAGRAM: "INSTAGRAM",
  TIKTOK: "TIKTOK",
  SEO: "SEO",
  REFERRAL: "REFERRAL",
  OTHER: "OTHER",
} as const;

export type TOrderPlatform = keyof typeof ORDER_PLATFORMS;

export const ORDER_DELIVERY_PARTNERS = {
  CITYPAK: "CITYPAK",
  PICKME: "PICKME",
  PICKUP: "PICKUP",
  OTHER: "OTHER",
} as const;

export type TDeliveryPartner = keyof typeof ORDER_DELIVERY_PARTNERS;

export type TCreateOrderPayload = {
  placedAt?: string;
  createdAt?: string;
  createdBy: string;

  status: TOrderStatus;
  platform: TOrderPlatform;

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

  deliveryPartner?: TDeliveryPartner;
  trackingNumber?: string;

  notes?: string;

  // dimension?: string;
  // codPaid?: boolean;
};
// API call
const createOrderApi = async (
  data: TCreateOrderPayload
): Promise<{ orderId: number }> => {
  const response = await privateApi.post("/api/v1.0/order/create", data);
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
