import { useState, useCallback } from "react";
import type { TCostsFilters } from "@/hooks/action-hooks/cost/use-costs-list.action";
import type { TCost } from "@/types/cost";

export type TCostsListUIState = {
  selectedCosts: string[];
  currentCost: TCost | null;
  isCostDialogOpen: boolean;
};

type TParams = {
  initialFilters?: TCostsFilters;
  initialPageSize?: number;
};

export const useCostsListState = ({
  initialFilters = {},
  initialPageSize = 10
}: TParams = {}) => {
  const [selectedCosts, setSelectedCosts] = useState<string[]>([]);
  const [currentCost, setCurrentCost] = useState<TCost | null>(null);
  const [isCostDialogOpen, setIsCostDialogOpen] = useState(false);

  // Selection handlers
  const handleSelectCost = useCallback((costId: string) => {
    setSelectedCosts((prev) =>
      prev.includes(costId)
        ? prev.filter((id) => id !== costId)
        : [...prev, costId]
    );
  }, []);

  const handleSelectAll = useCallback((costs: TCost[]) => {
    const costIds = costs.map((cost) => cost.id.toString());
    setSelectedCosts((prev) =>
      prev.length === costIds.length ? [] : costIds
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedCosts([]);
  }, []);

  const isCostSelected = useCallback((costId: string) => {
    return selectedCosts.includes(costId);
  }, [selectedCosts]);

  const isAllSelected = useCallback((costs: TCost[]) => {
    if (costs.length === 0) return false;
    const costIds = costs.map((cost) => cost.id.toString());
    return costIds.every((id) => selectedCosts.includes(id));
  }, [selectedCosts]);

  // Cost dialog handlers
  const handleOpenCost = useCallback((cost: TCost) => {
    setCurrentCost(cost);
    setIsCostDialogOpen(true);
  }, []);

  const closeCostDialog = useCallback(() => {
    setCurrentCost(null);
    setIsCostDialogOpen(false);
  }, []);

  // Bulk operations
  const getSelectedCostsCount = useCallback(() => {
    return selectedCosts.length;
  }, [selectedCosts]);

  const hasSelectedCosts = useCallback(() => {
    return selectedCosts.length > 0;
  }, [selectedCosts]);

  return {
    // State
    selectedCosts,
    currentCost,
    isCostDialogOpen,

    // Selection methods
    handleSelectCost,
    handleSelectAll,
    clearSelection,
    isCostSelected,
    isAllSelected,

    // Cost dialog methods
    handleOpenCost,
    closeCostDialog,

    // Utility methods
    getSelectedCostsCount,
    hasSelectedCosts,

    // Initial params for action hook
    initialFilters,
    initialPageSize,
  };
};