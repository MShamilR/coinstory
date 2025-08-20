import {
  Search,
  Filter,
  Download,
  Eye,
  MoreVertical,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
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
import { Link } from "react-router-dom";
import { OrderStatusSelect } from "@/components/OrderStatusSelect";
import { EditOrderDialog } from "@/components/EditOrderDialog";
import { ViewOrderDialog } from "@/components/ViewOrderDialog";
import { toast } from "sonner";
import { useOrdersListAction } from "@/hooks/action-hooks/order/use-orders-list.action";
import { useOrdersListState } from "@/hooks/state-hooks/order/use-orders-list.state";
import type {
  TOrder,
  TOrderStatus,
  TOrderPlatform,
  TDeliveryPartner,
} from "@/types/order";

// const getStatusBadge = (status: string) => {
//   switch (status) {
//     case "confirmed":
//       return (
//         <Badge className="bg-status-confirmed text-white">Confirmed</Badge>
//       );
//     case "shipped":
//       return <Badge className="bg-status-shipped text-white">Shipped</Badge>;
//     case "unconfirmed":
//       return (
//         <Badge className="bg-status-unconfirmed text-white">Unconfirmed</Badge>
//       );
//     case "fake-order":
//       return <Badge className="bg-status-fake text-white">Fake Order</Badge>;
//     case "ready-to-ship":
//       return (
//         <Badge className="bg-status-pending text-white">Ready to Ship</Badge>
//       );
//     default:
//       return <Badge variant="secondary">{status}</Badge>;
//   }
// };

export default function OrdersList() {
  // Initialize state hook
  const uiState = useOrdersListState({
    initialPageSize: 10,
  });

  // Initialize action hook with state params
  const ordersAction = useOrdersListAction({
    initialFilters: uiState.initialFilters,
    initialPageSize: uiState.initialPageSize,
  });

  const handleSearch = (value: string) => {
    ordersAction.updateSearch(value);
  };

  const handlePlatformFilter = (platform: string) => {
    const newPlatform =
      ordersAction.filters.platform === platform
        ? undefined
        : (platform as TOrderPlatform);
    ordersAction.updatePlatform(newPlatform);
  };

  const handleStatusFilter = (status: string) => {
    const newStatus =
      ordersAction.filters.status === status
        ? undefined
        : (status as TOrderStatus);
    ordersAction.updateStatus(newStatus);
  };

  const handlePartnerFilter = (partner: string) => {
    const newPartner =
      ordersAction.filters.deliveryPartner === partner
        ? undefined
        : (partner as TDeliveryPartner);
    ordersAction.updateDeliveryPartner(newPartner);
  };

  const handleExportCSV = () => {
    console.log("Exporting orders to CSV...");
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    // TODO: Implement backend update
    toast.success(`Order ${orderId} status changed to ${newStatus}`);
    ordersAction.refetch();
  };

  const handleSaveOrder = (updatedOrder: TOrder) => {
    // TODO: Implement backend update
    toast.success(
      `Order ${updatedOrder.orderNumber} has been successfully updated`
    );
    uiState.closeEditDialog();
    ordersAction.refetch();
  };

  const handleBulkStatusChange = (newStatus: string) => {
    uiState.selectedOrders.forEach((orderId) => {
      handleStatusChange(orderId, newStatus);
    });
    uiState.clearSelection();
  };

  const handleBulkDelete = () => {
    toast.success(`${uiState.selectedOrders.length} orders would be deleted`);
    uiState.clearSelection();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground">
            Manage and track all your orders
          </p>
        </div>
        <div className="flex gap-2">
          {uiState.hasSelectedOrders() && (
            <div className="flex gap-2 mr-4">
              <Button
                onClick={() => handleBulkStatusChange("CONFIRMED")}
                variant="outline"
                size="sm"
              >
                Mark Confirmed
              </Button>
              <Button
                onClick={() => handleBulkStatusChange("SHIPPED")}
                variant="outline"
                size="sm"
              >
                Mark Shipped
              </Button>
              <Button
                onClick={handleBulkDelete}
                variant="outline"
                size="sm"
                className="text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          )}
          <Button onClick={handleExportCSV} variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
          <Link to="/orders/new">
            <Button size="sm" className="shadow-primary">
              Create Order
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters and Search */}
      <Card className="shadow-card">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by customer, order number, or tracking ID..."
                value={ordersAction.filters.search || ""}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={
                      ordersAction.filters.platform ? "default" : "outline"
                    }
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Platform{" "}
                    {ordersAction.filters.platform &&
                      `(${ordersAction.filters.platform})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("FACEBOOK")}
                  >
                    Facebook
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("INSTAGRAM")}
                  >
                    Instagram
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("TIKTOK")}
                  >
                    TikTok
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("FACEBOOK_MARKETPLACE")}
                  >
                    FB Marketplace
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={
                      ordersAction.filters.status ? "default" : "outline"
                    }
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Status{" "}
                    {ordersAction.filters.status &&
                      `(${ordersAction.filters.status})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("UNCONFIRMED")}
                  >
                    Unconfirmed
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("CONFIRMED")}
                  >
                    Confirmed
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("SHIPPED")}
                  >
                    Shipped
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("RETURNED")}
                  >
                    Returned
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("FAKE_ORDER")}
                  >
                    Fake Order
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={
                      ordersAction.filters.deliveryPartner
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Partner{" "}
                    {ordersAction.filters.deliveryPartner &&
                      `(${ordersAction.filters.deliveryPartner})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => handlePartnerFilter("CITYPAK")}
                  >
                    Citypak
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePartnerFilter("PICKME")}
                  >
                    Pickme
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePartnerFilter("PICKUP")}
                  >
                    Pickup
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>All Orders ({ordersAction.pagination.total})</span>
            {uiState.hasSelectedOrders() && (
              <span className="text-sm font-normal text-muted-foreground">
                {uiState.getSelectedOrdersCount()} selected
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={uiState.isAllSelected(ordersAction.orders)}
                      onCheckedChange={() =>
                        uiState.handleSelectAll(ordersAction.orders)
                      }
                    />
                  </TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Profit</TableHead>
                  <TableHead>Tracking</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordersAction.isLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      Loading orders...
                    </TableCell>
                  </TableRow>
                ) : ordersAction.orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      No orders found
                    </TableCell>
                  </TableRow>
                ) : (
                  ordersAction.orders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-accent/50">
                      <TableCell>
                        <Checkbox
                          checked={uiState.isOrderSelected(order.id.toString())}
                          onCheckedChange={() =>
                            uiState.handleSelectOrder(order.id.toString())
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{order.orderNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            #{order.id}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {order.customerName || "N/A"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.customerPhone || "N/A"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {order.platform}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <OrderStatusSelect
                          currentStatus={order.status}
                          onStatusChange={(status) =>
                            handleStatusChange(order.id.toString(), status)
                          }
                        />
                      </TableCell>
                      <TableCell className="font-medium">
                        LKR {order.orderTotal?.toLocaleString() || "0"}
                      </TableCell>
                      <TableCell className="font-medium text-primary">
                        LKR {order.profitTotal?.toLocaleString() || "0"}
                      </TableCell>
                      <TableCell>
                        {order.trackingNumber ? (
                          <div>
                            <p className="font-mono text-sm">
                              {order.trackingNumber}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {order.deliveryPartner}
                            </p>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(order.placedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem
                              onClick={() => uiState.handleViewOrder(order)}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => uiState.handleEditOrder(order)}
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Order
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Download Invoice
                            </DropdownMenuItem>
                            <DropdownMenuItem>Print Label</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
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
            Showing{" "}
            {(ordersAction.pagination.page - 1) *
              ordersAction.pagination.limit +
              1}{" "}
            to{" "}
            {Math.min(
              ordersAction.pagination.page * ordersAction.pagination.limit,
              ordersAction.pagination.total
            )}{" "}
            of {ordersAction.pagination.total} orders
          </p>
          <div className="flex items-center gap-2">
            <span className="text-sm">Rows per page:</span>
            <Select
              value={ordersAction.pagination.limit.toString()}
              onValueChange={(value) =>
                ordersAction.changePageSize(parseInt(value))
              }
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
            onClick={ordersAction.goToPreviousPage}
            disabled={ordersAction.pagination.page === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <div className="flex items-center gap-1">
            {Array.from(
              { length: Math.min(5, ordersAction.pagination.totalPages) },
              (_, i) => {
                const pageNumber =
                  ordersAction.pagination.page <= 3
                    ? i + 1
                    : ordersAction.pagination.page + i - 2;

                if (pageNumber > ordersAction.pagination.totalPages)
                  return null;

                return (
                  <Button
                    key={pageNumber}
                    variant={
                      pageNumber === ordersAction.pagination.page
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    className="w-8"
                    onClick={() => ordersAction.goToPage(pageNumber)}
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
            onClick={ordersAction.goToNextPage}
            disabled={
              ordersAction.pagination.page ===
              ordersAction.pagination.totalPages
            }
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <EditOrderDialog
        open={uiState.isEditDialogOpen}
        onOpenChange={uiState.closeEditDialog}
        order={uiState.editingOrder}
        onSave={handleSaveOrder}
      />

      <ViewOrderDialog
        open={uiState.isViewDialogOpen}
        onOpenChange={uiState.closeViewDialog}
        order={uiState.viewingOrder}
      />
    </div>
  );
}
