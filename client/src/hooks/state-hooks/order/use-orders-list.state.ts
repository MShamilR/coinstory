import { useState, useCallback } from "react";
import type { TOrdersFilters } from "@/hooks/action-hooks/order/use-orders-list.action";
import type { TOrder } from "@/types/order";

export type TOrdersListUIState = {
  selectedOrders: string[];
  editingOrder: TOrder | null;
  isEditDialogOpen: boolean;
  viewingOrder: TOrder | null;
  isViewDialogOpen: boolean;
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
  const [editingOrder, setEditingOrder] = useState<TOrder | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [viewingOrder, setViewingOrder] = useState<TOrder | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);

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

  // Edit dialog handlers
  const handleEditOrder = useCallback((order: TOrder) => {
    setEditingOrder(order);
    setIsEditDialogOpen(true);
  }, []);

  const closeEditDialog = useCallback(() => {
    setEditingOrder(null);
    setIsEditDialogOpen(false);
  }, []);

  // View dialog handlers
  const handleViewOrder = useCallback((order: TOrder) => {
    setViewingOrder(order);
    setIsViewDialogOpen(true);
  }, []);

  const closeViewDialog = useCallback(() => {
    setViewingOrder(null);
    setIsViewDialogOpen(false);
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
    editingOrder,
    isEditDialogOpen,
    viewingOrder,
    isViewDialogOpen,
    
    // Selection methods
    handleSelectOrder,
    handleSelectAll,
    clearSelection,
    isOrderSelected,
    isAllSelected,
    
    // Edit dialog methods
    handleEditOrder,
    closeEditDialog,
    
    // View dialog methods
    handleViewOrder,
    closeViewDialog,
    
    // Utility methods
    getSelectedOrdersCount,
    hasSelectedOrders,
    
    // Initial params for action hook
    initialFilters,
    initialPageSize,
  };
};