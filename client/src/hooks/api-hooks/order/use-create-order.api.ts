import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TOrder } from "@/types/order";

export type TCreateOrderPayload = Omit<
  TOrder,
  "id" | "createdAt" | "createdBy"
> & {
  orderNumber?: string; // Make orderNumber optional for creation since server auto-generates it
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
