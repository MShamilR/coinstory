import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "../../../lib/api/axios/private";
import type { TOrder } from "@/types/order";

interface UpdateOrderRequest {
  status: string;
  platform: string;
  products?: {
    id?: number;
    name: string;
    internalCode: string;
    quantity: number;
    unitPriceAtPurchase: number;
    unitPriceAtSale: number;
  }[];
  collectionAmount?: number;
  deliveryCharge?: number;
  orderTotal?: number;
  profitTotal?: number;
  customerProfileUrl?: string;
  shippingLabelDetails?: string;
  dispatchWeight?: number;
  isCOD: boolean;
  deliveryPartner?: string;
  trackingNumber?: string;
  notes?: string;
}

interface UpdateOrderResponse {
  success: boolean;
  message: string;
  data: TOrder;
}

const updateOrderApi = async (
  orderId: string,
  orderData: UpdateOrderRequest
): Promise<UpdateOrderResponse> => {
  const response = await privateApi.put(`api/v1.0/orders/update/${orderId}`, orderData);
  return response.data;
};

interface UpdateOrderStatusResponse {
  success: boolean;
  message: string;
  data: {
    orderId: number;
    status: string;
    orderNumber?: string;
  };
}

const updateOrderStatusApi = async (
  orderId: string,
  status: string
): Promise<UpdateOrderStatusResponse> => {
  const response = await privateApi.patch(
    `api/v1.0/orders/update-status/${orderId}`,
    { status }
  );
  return response.data;
};

interface UpdateCODPaymentStatusResponse {
  success: boolean;
  message: string;
  data: {
    orderId: number;
    codPaymentStatus: string;
    orderNumber?: string;
  };
}

const updateCODPaymentStatusApi = async (
  orderId: string,
  codPaymentStatus: string
): Promise<UpdateCODPaymentStatusResponse> => {
  const response = await privateApi.patch(
    `api/v1.0/orders/update-cod-payment/${orderId}`,
    { codPaymentStatus }
  );
  return response.data;
};

// Hook types
type TUseUpdateOrderOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<UpdateOrderResponse, Error, { orderId: string; orderData: UpdateOrderRequest }>,
    "mutationFn"
  >;
};

type TUseUpdateOrderStatusOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<UpdateOrderStatusResponse, Error, { orderId: string; status: string }>,
    "mutationFn"
  >;
};

type TUseUpdateCODPaymentStatusOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<UpdateCODPaymentStatusResponse, Error, { orderId: string; codPaymentStatus: string }>,
    "mutationFn"
  >;
};

// Hooks
export const useUpdateOrder = ({
  mutationConfig,
}: TUseUpdateOrderOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: ({ orderId, orderData }: { orderId: string; orderData: UpdateOrderRequest }) =>
      updateOrderApi(orderId, orderData),
  });
};

export const useUpdateOrderStatus = ({
  mutationConfig,
}: TUseUpdateOrderStatusOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: ({ orderId, status }: { orderId: string; status: string }) =>
      updateOrderStatusApi(orderId, status),
  });
};

export const useUpdateCODPaymentStatus = ({
  mutationConfig,
}: TUseUpdateCODPaymentStatusOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: ({ orderId, codPaymentStatus }: { orderId: string; codPaymentStatus: string }) =>
      updateCODPaymentStatusApi(orderId, codPaymentStatus),
  });
};
