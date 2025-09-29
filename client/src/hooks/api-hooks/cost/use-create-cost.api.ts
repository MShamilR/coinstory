import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { TCost } from "@/types/cost";

export type TCreateCostPayload = {
  date: string;
  category: string;
  amount: number;
  description: string;
  orderId?: number;
};

const createCostApi = async (data: TCreateCostPayload): Promise<TCost> => {
  const response = await privateApi.post<TApiResponse<TCost>>(
    "/api/v1.0/costs",
    data
  );
  return response.data.data!;
};

type TUseCreateCostOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<TCost, Error, TCreateCostPayload>,
    "mutationFn"
  >;
};

export const useCreateCost = ({
  mutationConfig,
}: TUseCreateCostOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: createCostApi,
  });
};