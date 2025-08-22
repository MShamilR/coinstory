import { useDashboardStats } from "@/hooks/api-hooks/dashboard/use-dashboard-stats.api";
import { useDeliveryPartnerBreakdown } from "@/hooks/api-hooks/dashboard/use-delivery-partner-breakdown.api";
import { usePlatformBreakdown } from "@/hooks/api-hooks/dashboard/use-platform-breakdown.api";
import { useDailyTrends } from "@/hooks/api-hooks/dashboard/use-daily-trends.api";
import { useRecentOrders } from "@/hooks/api-hooks/dashboard/use-recent-orders.api";
import type { TDateRange } from "@/hooks/state-hooks/dashboard/use-dashboard.state";

export const useDashboardAction = (dateRange: TDateRange) => {
  const dashboardStats = useDashboardStats(dateRange);
  const deliveryPartnerBreakdown = useDeliveryPartnerBreakdown(dateRange);
  const platformBreakdown = usePlatformBreakdown(dateRange);
  const dailyTrends = useDailyTrends(dateRange);
  const recentOrders = useRecentOrders({ limit: 5 });

  const isLoading = 
    dashboardStats.isLoading ||
    deliveryPartnerBreakdown.isLoading ||
    platformBreakdown.isLoading ||
    dailyTrends.isLoading ||
    recentOrders.isLoading;

  const isError = 
    dashboardStats.isError ||
    deliveryPartnerBreakdown.isError ||
    platformBreakdown.isError ||
    dailyTrends.isError ||
    recentOrders.isError;

  const refetchAll = () => {
    dashboardStats.refetch();
    deliveryPartnerBreakdown.refetch();
    platformBreakdown.refetch();
    dailyTrends.refetch();
    recentOrders.refetch();
  };

  return {
    // Data
    stats: dashboardStats.data,
    deliveryPartnerBreakdown: deliveryPartnerBreakdown.data || [],
    platformBreakdown: platformBreakdown.data || [],
    dailyTrends: dailyTrends.data || [],
    recentOrders: recentOrders.data || [],
    
    // Loading states
    isLoading,
    isError,
    
    // Actions
    refetchAll,
  };
};