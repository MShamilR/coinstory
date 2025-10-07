import { useState } from "react";
import {
  Search,
  Filter,
  Eye,
  MoreVertical,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Plus,
  DollarSign,
  Calendar,
  BarChart3,
  RotateCcw,
} from "lucide-react";
import { addMonths, subMonths } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { CostDialog } from "@/components/CostDialog";
import { useLongPress } from "@/hooks/ui-hooks/use-long-press";
import type { TCost, TCostCategory } from "@/types/cost.d";
import { COST_CATEGORIES } from "@/types/cost.d";
import { useCostsListState } from "@/hooks/state-hooks/cost/use-costs-list.state";
import { useCostsListAction } from "@/hooks/action-hooks/cost/use-costs-list.action";
import { useCostStats } from "@/hooks/api-hooks/cost/use-cost-stats.api";

interface CostRowProps {
  cost: TCost;
  isSelected: boolean;
  onSelect: () => void;
  onOpenCost: () => void;
  onDelete: () => void;
}

function CostRow({
  cost,
  isSelected,
  onSelect,
  onOpenCost,
  onDelete,
}: CostRowProps) {
  const { isPressed, ...longPressProps } = useLongPress({
    onLongPress: onOpenCost,
    onDoubleClick: onOpenCost,
    threshold: 500,
    doubleClickThreshold: 300,
  });

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case "INVENTORY":
        return <Badge className="bg-blue-100 text-blue-800">Inventory</Badge>;
      case "MARKETING":
        return (
          <Badge className="bg-purple-100 text-purple-800">Marketing</Badge>
        );
      case "SHIPPING":
        return <Badge className="bg-green-100 text-green-800">Shipping</Badge>;
      case "PACKAGING":
        return (
          <Badge className="bg-yellow-100 text-yellow-800">Packaging</Badge>
        );
      case "UTILITIES":
        return (
          <Badge className="bg-orange-100 text-orange-800">Utilities</Badge>
        );
      case "RENT":
        return <Badge className="bg-red-100 text-red-800">Rent</Badge>;
      case "SALARIES":
        return (
          <Badge className="bg-indigo-100 text-indigo-800">Salaries</Badge>
        );
      case "EQUIPMENT":
        return <Badge className="bg-gray-100 text-gray-800">Equipment</Badge>;
      case "SOFTWARE":
        return <Badge className="bg-cyan-100 text-cyan-800">Software</Badge>;
      case "MISCELLANEOUS":
        return (
          <Badge className="bg-pink-100 text-pink-800">Miscellaneous</Badge>
        );
      default:
        return <Badge variant="secondary">{category}</Badge>;
    }
  };

  return (
    <TableRow
      className={`hover:bg-accent/50 cursor-pointer transition-colors ${
        isPressed ? "bg-accent/30" : ""
      }`}
      {...longPressProps}
    >
      <TableCell onClick={(e) => e.stopPropagation()}>
        <Checkbox checked={isSelected} onCheckedChange={onSelect} />
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {new Date(cost.date).toLocaleDateString()}
      </TableCell>
      <TableCell>{getCategoryBadge(cost.category)}</TableCell>
      <TableCell className="font-medium">
        LKR {cost.amount.toLocaleString()}
      </TableCell>
      <TableCell className="max-w-xs">
        <div className="truncate" title={cost.description}>
          {cost.description}
        </div>
      </TableCell>
      <TableCell className="text-sm">
        {cost.order ? (
          <Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">
            #{cost.order.orderNumber}
          </Badge>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
      </TableCell>
      <TableCell className="text-sm text-muted-foreground">
        {new Date(cost.createdAt).toLocaleDateString()}
      </TableCell>
      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onMouseUp={(e) => e.stopPropagation()}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onOpenCost();
              }}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
              <Eye className="mr-2 h-4 w-4" />
              View/Edit Cost
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
              className="text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

export default function CostsList() {
  const costsState = useCostsListState();
  const costsAction = useCostsListAction({
    initialPageSize: costsState.initialPageSize,
    initialFilters: costsState.initialFilters,
  });

  // Get month stats based on selected month
  const dateRange = costsState.getDateRange();
  const { data: monthlyStats, isLoading: isStatsLoading } = useCostStats({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
  });

  const [dialogMode, setDialogMode] = useState<"create" | "edit">("edit");

  // Month navigation handlers
  const handlePreviousMonth = () => {
    costsState.handleMonthChange(subMonths(costsState.selectedMonth, 1));
  };

  const handleNextMonth = () => {
    costsState.handleMonthChange(addMonths(costsState.selectedMonth, 1));
  };

  const handleCurrentMonth = () => {
    costsState.handleMonthChange(new Date());
  };

  // Extract data from hooks
  const {
    costs,
    pagination,
    filters,
    isLoading,
    isError,
    createCost,
    updateCost,
    deleteCost,
    bulkDeleteCosts,
    isCreating,
    isBulkDeleting,
  } = costsAction;
  const {
    selectedCosts,
    currentCost,
    isCostDialogOpen,
    handleSelectCost,
    handleSelectAll,
    handleOpenCost,
    closeCostDialog,
    hasSelectedCosts,
    getSelectedCostsCount,
    isAllSelected,
    isCostSelected,
  } = costsState;

  const handleSearch = (value: string) => {
    costsAction.updateSearch(value);
  };

  const handleCategoryFilter = (category: string) => {
    const newCategory =
      filters.category === category ? undefined : (category as TCostCategory);
    costsAction.updateCategory(newCategory);
  };

  const handleOpenCostWrapper = (cost: TCost) => {
    handleOpenCost(cost);
    setDialogMode("edit");
  };

  const handleCreateCost = () => {
    handleOpenCost(null as unknown as TCost); // Will be null in the dialog
    setDialogMode("create");
  };

  const handleSaveCost = async (updatedCost: TCost) => {
    try {
      if (dialogMode === "create") {
        await createCost({
          date: updatedCost.date,
          category: updatedCost.category,
          amount: updatedCost.amount,
          description: updatedCost.description,
          orderId: updatedCost.orderId,
        });
        toast.success("Cost added successfully");
      } else {
        await updateCost(updatedCost.id, {
          date: updatedCost.date,
          category: updatedCost.category,
          amount: updatedCost.amount,
          description: updatedCost.description,
        });
        toast.success("Cost updated successfully");
      }
      closeCostDialog();
    } catch (error) {
      toast.error(
        dialogMode === "create"
          ? "Failed to create cost"
          : "Failed to update cost"
      );
      console.error("Error saving cost:", error);
    }
  };

  const handleDeleteCost = async (costId: number) => {
    try {
      await deleteCost(costId);
      toast.success("Cost deleted successfully");
    } catch (error) {
      toast.error("Failed to delete cost");
      console.error("Error deleting cost:", error);
    }
  };

  const handleBulkDelete = async () => {
    try {
      const selectedIds = Array.from(selectedCosts).map((id) => parseInt(id));
      const selectedCount = getSelectedCostsCount();

      await bulkDeleteCosts(selectedIds);
      toast.success(`${selectedCount} costs deleted successfully`);
      costsState.clearSelection();
    } catch (error) {
      toast.error("Failed to delete costs");
      console.error("Error bulk deleting costs:", error);
    }
  };

  const monthlyAmount = parseFloat(monthlyStats?.total?.totalAmount || "0");
  const monthlyCostCount = parseInt(monthlyStats?.total?.totalCosts || "0");
  const activeCategoriesCount = monthlyStats?.byCategory?.length || 0;

  // Show loading state only for initial load (when there's no data and no active filters)
  if (isLoading && costs.length === 0 && !costsAction.hasActiveFilters) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <RotateCcw className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading costs...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (isError) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <p className="text-destructive mb-4">Failed to load costs</p>
            <Button onClick={costsAction.refetch} variant="outline">
              <RotateCcw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Costs</h1>
          <p className="text-muted-foreground">
            Track and manage all your business expenses
          </p>
        </div>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePreviousMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCurrentMonth}
              className="min-w-[120px]"
            >
              <Calendar className="mr-2 h-4 w-4" />
              {costsState.getDisplayMonth()}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleNextMonth}
              disabled={
                costsState.selectedMonth.getMonth() === new Date().getMonth() &&
                costsState.selectedMonth.getFullYear() ===
                  new Date().getFullYear()
              }
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex gap-2">
            {hasSelectedCosts() && (
              <Button
                onClick={handleBulkDelete}
                variant="outline"
                size="sm"
                className="text-destructive"
                disabled={isBulkDeleting}
              >
                {isBulkDeleting ? (
                  <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="mr-2 h-4 w-4" />
                )}
                Delete ({getSelectedCostsCount()})
              </Button>
            )}
            <Button
              onClick={handleCreateCost}
              size="sm"
              className="shadow-primary"
              disabled={isCreating}
            >
              {isCreating ? (
                <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Add Cost
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Amount
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {isStatsLoading ? (
                <RotateCcw className="h-6 w-6 animate-spin" />
              ) : (
                `LKR ${monthlyAmount.toLocaleString()}`
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {costsState.getDisplayMonth()}'s expenses
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Monthly Cost Items
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isStatsLoading ? (
                <RotateCcw className="h-6 w-6 animate-spin" />
              ) : (
                monthlyCostCount
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Cost items in {costsState.getDisplayMonth()}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-card hover:shadow-elevated transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Categories spent on
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isStatsLoading ? (
                <RotateCcw className="h-6 w-6 animate-spin" />
              ) : (
                activeCategoriesCount
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Categories in {costsState.getDisplayMonth()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="shadow-card">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              {costsAction.isFetching ? (
                <RotateCcw className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-primary animate-spin" />
              ) : (
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              )}
              <Input
                placeholder="Search by description or category..."
                value={filters.search || ""}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={filters.category ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Category {filters.category && `(${filters.category})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {Object.entries(COST_CATEGORIES).map(([key, value]) => (
                    <DropdownMenuItem
                      key={key}
                      onClick={() => handleCategoryFilter(value)}
                    >
                      {key.charAt(0) + key.slice(1).toLowerCase()}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Costs Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span>All Costs ({pagination.total})</span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Eye className="h-3 w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    Double-click or long-press a row to view/edit cost details
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
            {hasSelectedCosts() && (
              <span className="text-sm font-normal text-muted-foreground">
                {getSelectedCostsCount()} selected
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto overflow-y-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={isAllSelected(costs)}
                      onCheckedChange={() => handleSelectAll(costs)}
                    />
                  </TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Linked Order</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {costs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No costs found
                    </TableCell>
                  </TableRow>
                ) : (
                  costs.map((cost) => (
                    <CostRow
                      key={cost.id}
                      cost={cost}
                      isSelected={isCostSelected(cost.id.toString())}
                      onSelect={() => handleSelectCost(cost.id.toString())}
                      onOpenCost={() => handleOpenCostWrapper(cost)}
                      onDelete={() => handleDeleteCost(cost.id)}
                    />
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">
            Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
            {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
            {pagination.total} costs
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm">Rows per page:</span>
            <Select
              value={pagination.limit.toString()}
              onValueChange={(value) => {
                costsAction.changePageSize(parseInt(value));
              }}
            >
              <SelectTrigger className="w-16">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={costsAction.goToPreviousPage}
            disabled={pagination.page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <div className="flex items-center gap-1">
            {Array.from(
              { length: Math.min(5, pagination.totalPages) },
              (_, i) => {
                const pageNumber =
                  pagination.page <= 3 ? i + 1 : pagination.page + i - 2;

                if (pageNumber > pagination.totalPages) return null;

                return (
                  <Button
                    key={pageNumber}
                    variant={
                      pageNumber === pagination.page ? "default" : "outline"
                    }
                    size="sm"
                    className="w-8"
                    onClick={() => costsAction.goToPage(pageNumber)}
                  >
                    {pageNumber}
                  </Button>
                );
              }
            )}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={costsAction.goToNextPage}
            disabled={pagination.page === pagination.totalPages}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <CostDialog
        open={isCostDialogOpen}
        onOpenChange={closeCostDialog}
        cost={currentCost}
        onSave={handleSaveCost}
        mode={dialogMode}
      />
    </div>
  );
}
