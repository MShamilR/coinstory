import { useState, useCallback, useMemo } from "react";
import { useOrders } from "@/hooks/api-hooks/order/use-orders-list.api";
import type {
  TOrderStatus,
  TOrderPlatform,
  TDeliveryPartner,
} from "@/types/order";

export type TOrdersFilters = {
  platform?: TOrderPlatform;
  status?: TOrderStatus;
  deliveryPartner?: TDeliveryPartner;
  search?: string;
  sortBy?: "date" | "orderNumber";
};

export type TOrdersPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type TParams = {
  initialFilters?: TOrdersFilters;
  initialPageSize?: number;
};

export const useOrdersListAction = ({
  initialFilters = {},
  initialPageSize = 10,
}: TParams = {}) => {
  const [filters, setFilters] = useState<TOrdersFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const ordersQuery = useOrders({
    pagination: {
      page: currentPage,
      limit: pageSize,
    },
    filters,
  });

  // Extract data from the response
  const orders = useMemo(() => {
    if (!ordersQuery.data?.data || !Array.isArray(ordersQuery.data.data)) {
      return [];
    }
    return ordersQuery.data.data;
  }, [ordersQuery.data]);

  const pagination: TOrdersPagination = useMemo(() => {
    if (!ordersQuery.data?.pagination) {
      return {
        page: currentPage,
        limit: pageSize,
        total: 0,
        totalPages: 0,
      };
    }
    return ordersQuery.data.pagination;
  }, [ordersQuery.data, currentPage, pageSize]);

  // Filter handlers
  const updateFilters = useCallback((newFilters: Partial<TOrdersFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setCurrentPage(1); // Reset to first page when filters change
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setCurrentPage(1);
  }, []);

  const updateSearch = useCallback(
    (search: string) => {
      updateFilters({ search });
    },
    [updateFilters]
  );

  const updatePlatform = useCallback(
    (platform?: TOrderPlatform) => {
      updateFilters({ platform });
    },
    [updateFilters]
  );

  const updateStatus = useCallback(
    (status?: TOrderStatus) => {
      updateFilters({ status });
    },
    [updateFilters]
  );

  const updateDeliveryPartner = useCallback(
    (deliveryPartner?: TDeliveryPartner) => {
      updateFilters({ deliveryPartner });
    },
    [updateFilters]
  );

  const updateSortBy = useCallback(
    (sortBy?: "date" | "orderNumber") => {
      updateFilters({ sortBy });
    },
    [updateFilters]
  );

  // Pagination handlers
  const goToPage = useCallback(
    (page: number) => {
      if (page >= 1 && page <= pagination.totalPages) {
        setCurrentPage(page);
      }
    },
    [pagination.totalPages]
  );

  const goToNextPage = useCallback(() => {
    if (currentPage < pagination.totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  }, [currentPage, pagination.totalPages]);

  const goToPreviousPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  }, [currentPage]);

  const changePageSize = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  // Utility functions
  const hasActiveFilters = useMemo(() => {
    return !!(
      filters.platform ||
      filters.status ||
      filters.deliveryPartner ||
      filters.search ||
      (filters.sortBy && filters.sortBy !== "date")
    );
  }, [filters]);

  const refetch = useCallback(() => {
    return ordersQuery.refetch();
  }, [ordersQuery]);

  return {
    // Data
    orders,
    pagination,
    filters,

    // Loading states
    isLoading: ordersQuery.isLoading,
    isFetching: ordersQuery.isFetching,
    isError: ordersQuery.isError,
    error: ordersQuery.error,

    // Filter actions
    updateFilters,
    clearFilters,
    updateSearch,
    updatePlatform,
    updateStatus,
    updateDeliveryPartner,
    updateSortBy,

    // Pagination actions
    goToPage,
    goToNextPage,
    goToPreviousPage,
    changePageSize,

    // Utility
    hasActiveFilters,
    refetch,
  };
};
