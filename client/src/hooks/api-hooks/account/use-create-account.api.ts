import { useMutation, useQueryClient } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";
import type { TApiResponse } from "@/types/response";
import type { Account, CreateAccountRequest } from "@/types/account";

const createAccount = async (
  accountData: CreateAccountRequest
): Promise<Account> => {
  const { data } = await privateApi.post<TApiResponse<Account>>(
    "/api/v1.0/accounts",
    accountData
  );
  return data.data;
};

export const useCreateAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};
