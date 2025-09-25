import { useState, useCallback, useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCosts, useCostCategories, costsMutations, type TCreateCostData, type TUpdateCostData } from "@/hooks/api-hooks/cost/use-costs-list.api";
import type { TCostCategory } from "@/types/cost";

export type TCostsFilters = {
  category?: TCostCategory;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
};

export type TCostsPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type TParams = {
  initialFilters?: TCostsFilters;
  initialPageSize?: number;
};

export const useCostsListAction = ({
  initialFilters = {},
  initialPageSize = 10,
}: TParams = {}) => {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<TCostsFilters>(initialFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const costsQuery = useCosts({
    pagination: {
      page: currentPage,
      limit: pageSize,
    },
    filters,
  });

  const categoriesQuery = useCostCategories();

  // Extract data from the response
  const costs = useMemo(() => {
    if (!costsQuery.data?.data || !Array.isArray(costsQuery.data.data)) {
      return [];
    }
    return costsQuery.data.data;
  }, [costsQuery.data]);

  const pagination: TCostsPagination = useMemo(() => {
    if (!costsQuery.data?.pagination) {
      return {
        page: currentPage,
        limit: pageSize,
        total: 0,
        totalPages: 0,
      };
    }
    return costsQuery.data.pagination;
  }, [costsQuery.data, currentPage, pageSize]);

  // Filter handlers
  const updateFilters = useCallback((newFilters: Partial<TCostsFilters>) => {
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

  const updateCategory = useCallback(
    (category?: TCostCategory) => {
      updateFilters({ category });
    },
    [updateFilters]
  );

  const updateDateRange = useCallback(
    (dateFrom?: string, dateTo?: string) => {
      updateFilters({ dateFrom, dateTo });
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
      filters.category ||
      filters.search ||
      filters.dateFrom ||
      filters.dateTo
    );
  }, [filters]);

  // Mutations
  const createCostMutation = useMutation({
    mutationFn: costsMutations.createCost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["costs"] });
    },
  });

  const updateCostMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: TUpdateCostData }) =>
      costsMutations.updateCost(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["costs"] });
      queryClient.invalidateQueries({ queryKey: ["cost"] });
    },
  });

  const deleteCostMutation = useMutation({
    mutationFn: costsMutations.deleteCost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["costs"] });
    },
  });

  const bulkDeleteCostsMutation = useMutation({
    mutationFn: costsMutations.bulkDeleteCosts,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["costs"] });
    },
  });

  const refetch = useCallback(() => {
    return costsQuery.refetch();
  }, [costsQuery]);

  // Mutation wrappers
  const createCost = useCallback((costData: TCreateCostData) => {
    return createCostMutation.mutateAsync(costData);
  }, [createCostMutation]);

  const updateCost = useCallback((id: number, updates: TUpdateCostData) => {
    return updateCostMutation.mutateAsync({ id, updates });
  }, [updateCostMutation]);

  const deleteCost = useCallback((id: number) => {
    return deleteCostMutation.mutateAsync(id);
  }, [deleteCostMutation]);

  const bulkDeleteCosts = useCallback((ids: number[]) => {
    return bulkDeleteCostsMutation.mutateAsync(ids);
  }, [bulkDeleteCostsMutation]);

  return {
    // Data
    costs,
    pagination,
    filters,
    categories: categoriesQuery.data || [],

    // Loading states
    isLoading: costsQuery.isLoading,
    isFetching: costsQuery.isFetching,
    isError: costsQuery.isError,
    error: costsQuery.error,

    // Mutation loading states
    isCreating: createCostMutation.isPending,
    isUpdating: updateCostMutation.isPending,
    isDeleting: deleteCostMutation.isPending,
    isBulkDeleting: bulkDeleteCostsMutation.isPending,

    // Filter actions
    updateFilters,
    clearFilters,
    updateSearch,
    updateCategory,
    updateDateRange,

    // Pagination actions
    goToPage,
    goToNextPage,
    goToPreviousPage,
    changePageSize,

    // Mutation actions
    createCost,
    updateCost,
    deleteCost,
    bulkDeleteCosts,

    // Utility
    hasActiveFilters,
    refetch,
  };
};