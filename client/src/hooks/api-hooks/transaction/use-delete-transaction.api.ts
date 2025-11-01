import { useMutation, useQueryClient } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

const deleteTransaction = async (id: number): Promise<void> => {
  await privateApi.delete(`/api/v1.0/transactions/${id}`);
};

export const useDeleteTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};
