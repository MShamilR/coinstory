import { useMutation, useQueryClient } from "@tanstack/react-query";
import privateApi from "../../../lib/api/axios/private";
import { toast } from "sonner";
import type { TOrder } from "@/types/order";
import type { AxiosError } from "axios";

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

const updateOrder = async (orderId: string, orderData: UpdateOrderRequest): Promise<UpdateOrderResponse> => {
  const response = await privateApi.put(`/order/update/${orderId}`, orderData);
  return response.data;
};

export const useUpdateOrderApi = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, orderData }: { orderId: string; orderData: UpdateOrderRequest }) =>
      updateOrder(orderId, orderData),
    onSuccess: (data) => {
      toast.success(data.message || "Order updated successfully");
      // Invalidate and refetch orders list
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (error: AxiosError<{ message: string }>) => {
      const message = error?.response?.data?.message || "Failed to update order";
      toast.error(message);
    },
  });
};