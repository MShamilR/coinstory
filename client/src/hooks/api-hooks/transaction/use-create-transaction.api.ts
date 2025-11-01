import { useMutation, useQueryClient } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { Transaction, CreateTransactionRequest } from "@/types/transaction";

const createTransaction = async (
  transactionData: CreateTransactionRequest
): Promise<Transaction> => {
  const { data } = await privateApi.post<TApiResponse<Transaction>>(
    "/api/v1.0/transactions",
    transactionData
  );
  return data.data;
};

export const useCreateTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};
