import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TCost } from "@/types/cost";

export type TUpdateCostPayload = {
  date?: string;
  category?: string;
  amount?: number;
  description?: string;
  orderId?: number;
};

type TUpdateCostParams = {
  id: number;
  updates: TUpdateCostPayload;
};

const updateCostApi = async ({ id, updates }: TUpdateCostParams): Promise<TCost> => {
  const response = await privateApi.put<TApiResponse<TCost>>(
    `/api/v1.0/costs/${id}`,
    updates
  );
  return response.data.data!;
};

type TUseUpdateCostOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<TCost, Error, TUpdateCostParams>,
    "mutationFn"
  >;
};

export const useUpdateCost = ({
  mutationConfig,
}: TUseUpdateCostOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: updateCostApi,
  });
};