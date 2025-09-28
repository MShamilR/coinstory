import { useMutation, type UseMutationOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";

type TBulkDeleteCostsPayload = {
  ids: number[];
};

type TBulkDeleteCostsResponse = {
  deletedCount: number;
};

const bulkDeleteCostsApi = async (
  payload: TBulkDeleteCostsPayload
): Promise<TBulkDeleteCostsResponse> => {
  const response = await privateApi.post<TApiResponse<TBulkDeleteCostsResponse>>(
    "/api/v1.0/costs/bulk-delete",
    payload
  );
  return response.data.data!;
};

type TUseBulkDeleteCostsOptions = {
  mutationConfig?: Omit<
    UseMutationOptions<TBulkDeleteCostsResponse, Error, TBulkDeleteCostsPayload>,
    "mutationFn"
  >;
};

export const useBulkDeleteCosts = ({
  mutationConfig,
}: TUseBulkDeleteCostsOptions = {}) => {
  return useMutation({
    ...mutationConfig,
    mutationFn: bulkDeleteCostsApi,
  });
};