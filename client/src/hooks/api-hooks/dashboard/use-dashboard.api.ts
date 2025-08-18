import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import privateApi from "@/lib/api/axios/private";

// Types
export type TDashboardKPI = {
  totalOrders: number;
  unconfirmed: number;
  confirmed: number;
  shipped: number;
  codPending: number;
  dailyProfit: number;
  weeklyProfit: number;
};

export type TWeeklyBreakdown = {
  byDeliveryPartner: {
    partner: string;
    orders: number;
    revenue: number;
    profit: number;
  }[];
  byPlatform: {
    platform: string;
    orders: number;
    revenue: number;
    profit: number;
  }[];
  dailyTrends: {
    day: string;
    orders: number;
    profit: number;
  }[];
};

export type TOrder = {
  id: string;
  customer: string;
  platform: string;
  status: "confirmed" | "shipped" | "unconfirmed" | "fake-order";
  amount: number;
  date: string;
};

type TDashboardData = {
  kpi: TDashboardKPI;
  weekly: TWeeklyBreakdown;
  recentOrders: TOrder[];
};

// API function
const useFetchDashboardApi = async (): Promise<TDashboardData> => {
  const response = await privateApi.get("/dashboard");
  return response.data.data;
};

// React Query Hook
type TUseDashboardOptions = {
  queryConfig?: UseQueryOptions<TDashboardData>;
};

export const useDashboard = ({ queryConfig }: TUseDashboardOptions = {}) => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: useFetchDashboardApi,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    retry: 3,
    ...queryConfig,
  });
};
