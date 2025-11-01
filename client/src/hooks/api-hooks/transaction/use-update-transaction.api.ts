import { useMutation, useQueryClient } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { Transaction, UpdateTransactionRequest } from "@/types/transaction";

const updateTransaction = async ({
  id,
  data: transactionData,
}: {
  id: number;
  data: UpdateTransactionRequest;
}): Promise<Transaction> => {
  const { data } = await privateApi.put<TApiResponse<Transaction>>(
    `/api/v1.0/transactions/${id}`,
    transactionData
  );
  return data.data;
};

export const useUpdateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};
