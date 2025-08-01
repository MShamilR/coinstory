/* eslint-disable @typescript-eslint/no-explicit-any */

export type TApiResponse<T = any> = {
  success: boolean;
  data?: T;
  messages?: string[];
  statusCode: number;
};

export type TSuccessRes<T = any> = TApiResponse<T>;

export type TErrorRes<T = any> = {
  response: {
    data: TApiResponse<T>;
  };
};

export type TPaginationListRes<T> = {
  page: number;
  records: T[];
  totalDocuments: number;
  totalPages: number;
};
