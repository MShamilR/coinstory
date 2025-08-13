import { useState, useCallback, useMemo } from "react";
import { useOrders } from "@/hooks/api-hooks/order/use-orders-list.api";
import type { TOrder, TOrderStatus, TOrderPlatform, TDeliveryPartner } from "@/types/order";

export type TOrdersFilters = {
  platform?: TOrderPlatform;
  status?: TOrderStatus;
  deliveryPartner?: TDeliveryPartner;
  search?: string;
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
  initialPageSize = 10 
}: TParams = {}) => {
  const [filters, setFilters] = useState<TOrdersFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const ordersQuery = useOrders({
    queryConfig: {
      select: (data) => data || [],
      queryKey: ["orders"],
    },
  });

  // Filtered and searched orders
  const filteredOrders = useMemo(() => {
    if (!ordersQuery.data) return [];

    return ordersQuery.data.filter((order: TOrder) => {
      // Platform filter
      if (filters.platform && order.platform !== filters.platform) {
        return false;
      }

      // Status filter
      if (filters.status && order.status !== filters.status) {
        return false;
      }

      // Delivery partner filter
      if (filters.deliveryPartner && order.deliveryPartner !== filters.deliveryPartner) {
        return false;
      }

      // Search filter (searches in order number, customer name, customer phone)
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        const searchFields = [
          order.orderNumber,
          order.customerName,
          order.customerPhone,
          order.trackingNumber,
        ];
        
        const matchesSearch = searchFields.some(field => 
          field?.toLowerCase().includes(searchTerm)
        );
        
        if (!matchesSearch) {
          return false;
        }
      }

      return true;
    });
  }, [ordersQuery.data, filters]);

  // Pagination calculations
  const totalOrders = filteredOrders.length;
  const totalPages = Math.ceil(totalOrders / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  const pagination: TOrdersPagination = {
    page: currentPage,
    limit: pageSize,
    total: totalOrders,
    totalPages,
  };

  // Filter handlers
  const updateFilters = useCallback((newFilters: Partial<TOrdersFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setCurrentPage(1); // Reset to first page when filters change
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setCurrentPage(1);
  }, []);

  const updateSearch = useCallback((search: string) => {
    updateFilters({ search });
  }, [updateFilters]);

  const updatePlatform = useCallback((platform?: TOrderPlatform) => {
    updateFilters({ platform });
  }, [updateFilters]);

  const updateStatus = useCallback((status?: TOrderStatus) => {
    updateFilters({ status });
  }, [updateFilters]);

  const updateDeliveryPartner = useCallback((deliveryPartner?: TDeliveryPartner) => {
    updateFilters({ deliveryPartner });
  }, [updateFilters]);

  // Pagination handlers
  const goToPage = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  }, [totalPages]);

  const goToNextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage(prev => prev + 1);
    }
  }, [currentPage, totalPages]);

  const goToPreviousPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage(prev => prev - 1);
    }
  }, [currentPage]);

  const changePageSize = useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when page size changes
  }, []);

  // Utility functions
  const hasActiveFilters = useMemo(() => {
    return !!(filters.platform || filters.status || filters.deliveryPartner || filters.search);
  }, [filters]);

  const refetch = useCallback(() => {
    return ordersQuery.refetch();
  }, [ordersQuery]);

  return {
    // Data
    orders: paginatedOrders,
    allOrders: filteredOrders,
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