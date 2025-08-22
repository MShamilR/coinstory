import { useState, useCallback } from "react";
import type { TOrdersFilters } from "@/hooks/action-hooks/order/use-orders-list.action";
import type { TOrder } from "@/types/order";

export type TOrdersListUIState = {
  selectedOrders: string[];
  currentOrder: TOrder | null;
  isOrderDialogOpen: boolean;
};

type TParams = {
  initialFilters?: TOrdersFilters;
  initialPageSize?: number;
};

export const useOrdersListState = ({ 
  initialFilters = {},
  initialPageSize = 10 
}: TParams = {}) => {
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [currentOrder, setCurrentOrder] = useState<TOrder | null>(null);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);

  // Selection handlers
  const handleSelectOrder = useCallback((orderId: string) => {
    setSelectedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  }, []);

  const handleSelectAll = useCallback((orders: TOrder[]) => {
    const orderIds = orders.map((order) => order.id.toString());
    setSelectedOrders((prev) =>
      prev.length === orderIds.length ? [] : orderIds
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedOrders([]);
  }, []);

  const isOrderSelected = useCallback((orderId: string) => {
    return selectedOrders.includes(orderId);
  }, [selectedOrders]);

  const isAllSelected = useCallback((orders: TOrder[]) => {
    if (orders.length === 0) return false;
    const orderIds = orders.map((order) => order.id.toString());
    return orderIds.every((id) => selectedOrders.includes(id));
  }, [selectedOrders]);

  // Order dialog handlers
  const handleOpenOrder = useCallback((order: TOrder) => {
    setCurrentOrder(order);
    setIsOrderDialogOpen(true);
  }, []);

  const closeOrderDialog = useCallback(() => {
    setCurrentOrder(null);
    setIsOrderDialogOpen(false);
  }, []);

  // Bulk operations
  const getSelectedOrdersCount = useCallback(() => {
    return selectedOrders.length;
  }, [selectedOrders]);

  const hasSelectedOrders = useCallback(() => {
    return selectedOrders.length > 0;
  }, [selectedOrders]);

  return {
    // State
    selectedOrders,
    currentOrder,
    isOrderDialogOpen,
    
    // Selection methods
    handleSelectOrder,
    handleSelectAll,
    clearSelection,
    isOrderSelected,
    isAllSelected,
    
    // Order dialog methods
    handleOpenOrder,
    closeOrderDialog,
    
    // Utility methods
    getSelectedOrdersCount,
    hasSelectedOrders,
    
    // Initial params for action hook
    initialFilters,
    initialPageSize,
  };
};