import { useState, useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCosts } from "@/hooks/api-hooks/cost/use-costs-list.api";
import { useCostCategories } from "@/hooks/api-hooks/cost/use-cost-categories.api";
import { useCreateCost } from "@/hooks/api-hooks/cost/use-create-cost.api";
import { useUpdateCost } from "@/hooks/api-hooks/cost/use-update-cost.api";
import { useDeleteCost } from "@/hooks/api-hooks/cost/use-delete-cost.api";
import { useBulkDeleteCosts } from "@/hooks/api-hooks/cost/use-bulk-delete-costs.api";
import type {
  TCostCategory,
  TCostsFilters,
  TCostsPagination,
} from "@/types/cost.d";
import type { TCreateCostPayload } from "@/hooks/api-hooks/cost/use-create-cost.api";
import type { TUpdateCostPayload } from "@/hooks/api-hooks/cost/use-update-cost.api";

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
  const createCostMutation = useCreateCost({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["costs"] });
        queryClient.invalidateQueries({ queryKey: ["cost-stats"] });
      },
    },
  });

  const updateCostMutation = useUpdateCost({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["costs"] });
        queryClient.invalidateQueries({ queryKey: ["cost"] });
        queryClient.invalidateQueries({ queryKey: ["cost-stats"] });
      },
    },
  });

  const deleteCostMutation = useDeleteCost({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["costs"] });
        queryClient.invalidateQueries({ queryKey: ["cost-stats"] });
      },
    },
  });

  const bulkDeleteCostsMutation = useBulkDeleteCosts({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["costs"] });
        queryClient.invalidateQueries({ queryKey: ["cost-stats"] });
      },
    },
  });

  const refetch = useCallback(() => {
    return costsQuery.refetch();
  }, [costsQuery]);

  // Mutation wrappers
  const createCostAction = useCallback(
    (costData: TCreateCostPayload) => {
      return createCostMutation.mutateAsync(costData);
    },
    [createCostMutation]
  );

  const updateCostAction = useCallback(
    (id: number, updates: TUpdateCostPayload) => {
      return updateCostMutation.mutateAsync({ id, updates });
    },
    [updateCostMutation]
  );

  const deleteCostAction = useCallback(
    (id: number) => {
      return deleteCostMutation.mutateAsync(id);
    },
    [deleteCostMutation]
  );

  const bulkDeleteCostsAction = useCallback(
    (ids: number[]) => {
      return bulkDeleteCostsMutation.mutateAsync({ ids });
    },
    [bulkDeleteCostsMutation]
  );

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
    createCost: createCostAction,
    updateCost: updateCostAction,
    deleteCost: deleteCostAction,
    bulkDeleteCosts: bulkDeleteCostsAction,

    // Utility
    hasActiveFilters,
    refetch,
  };
};
