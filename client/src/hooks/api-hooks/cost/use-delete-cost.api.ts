import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

type TDeleteCostResponse = { id: number };

const deleteCostApi = async (id: number): Promise<TDeleteCostResponse> => {
  const response = await privateApi.delete<TApiResponse<TDeleteCostResponse>>(
    `/api/v1.0/costs/${id}`
  );
  return response.data.data!;
};

type TUseDeleteCostOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<TDeleteCostResponse, Error, number>,
    "mutationFn"
  >;
};

export const useDeleteCost = ({
  mutationConfig,
}: TUseDeleteCostOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: deleteCostApi,
  });
};