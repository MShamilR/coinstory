import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Download,
  Eye,
  MoreVertical,
  Edit,
  Trash2,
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
import { Link } from "react-router-dom";
import { OrderStatusSelect } from "@/components/OrderStatusSelect";
import { EditOrderDialog } from "@/components/EditOrderDialog";
import { toast } from "sonner";

// Mock data - in real app, this would come from API
const ordersData = [
  {
    id: "ORD-001",
    orderNumber: "FB-2024-001",
    customer: "John Doe",
    customerPhone: "+94 77 123 4567",
    products: "Wireless Headphones, Phone Case",
    platform: "Facebook",
    status: "confirmed",
    amount: 2500,
    deliveryPartner: "Citypak",
    trackingNumber: "CP123456789",
    date: "2024-01-15",
    profit: 500,
  },
  {
    id: "ORD-002",
    orderNumber: "IG-2024-002",
    customer: "Jane Smith",
    customerPhone: "+94 71 987 6543",
    products: "Smart Watch",
    platform: "Instagram",
    status: "shipped",
    amount: 3200,
    deliveryPartner: "Pickme",
    trackingNumber: "PM987654321",
    date: "2024-01-15",
    profit: 800,
  },
  {
    id: "ORD-003",
    orderNumber: "TT-2024-003",
    customer: "Mike Johnson",
    customerPhone: "+94 76 555 1234",
    products: "Bluetooth Speaker",
    platform: "TikTok",
    status: "unconfirmed",
    amount: 1800,
    deliveryPartner: "Citypak",
    trackingNumber: "",
    date: "2024-01-14",
    profit: 300,
  },
  {
    id: "ORD-004",
    orderNumber: "FB-2024-004",
    customer: "Sarah Wilson",
    customerPhone: "+94 70 222 3333",
    products: "Phone Charger",
    platform: "FB Marketplace",
    status: "fake-order",
    amount: 0,
    deliveryPartner: "",
    trackingNumber: "",
    date: "2024-01-14",
    profit: 0,
  },
  {
    id: "ORD-005",
    orderNumber: "IG-2024-005",
    customer: "David Brown",
    customerPhone: "+94 75 888 9999",
    products: "Laptop Stand, USB Hub",
    platform: "Instagram",
    status: "ready-to-ship",
    amount: 4500,
    deliveryPartner: "Pickup",
    trackingNumber: "",
    date: "2024-01-13",
    profit: 1200,
  },
];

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
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOrders, setFilteredOrders] = useState(ordersData);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [editingOrder, setEditingOrder] = useState<
    (typeof ordersData)[0] | null
  >(null);
  const [platformFilter, setPlatformFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [partnerFilter, setPartnerFilter] = useState<string>("");

  const applyFilters = () => {
    let filtered = ordersData;

    // Apply search filter
    if (searchTerm.trim() !== "") {
      filtered = filtered.filter(
        (order) =>
          order.customer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply platform filter
    if (platformFilter) {
      filtered = filtered.filter((order) => order.platform === platformFilter);
    }

    // Apply status filter
    if (statusFilter) {
      filtered = filtered.filter((order) => order.status === statusFilter);
    }

    // Apply partner filter
    if (partnerFilter) {
      filtered = filtered.filter(
        (order) => order.deliveryPartner === partnerFilter
      );
    }

    setFilteredOrders(filtered);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
  };

  const handlePlatformFilter = (platform: string) => {
    setPlatformFilter(platformFilter === platform ? "" : platform);
  };

  const handleStatusFilter = (status: string) => {
    setStatusFilter(statusFilter === status ? "" : status);
  };

  const handlePartnerFilter = (partner: string) => {
    setPartnerFilter(partnerFilter === partner ? "" : partner);
  };

  // Apply filters whenever any filter changes
  useEffect(() => {
    applyFilters();
  }, [searchTerm, platformFilter, statusFilter, partnerFilter]);

  const handleExportCSV = () => {
    // In real app, this would generate and download a CSV file
    console.log("Exporting orders to CSV...");
  };

  const handleSelectOrder = (orderId: string) => {
    setSelectedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    setSelectedOrders(
      selectedOrders.length === filteredOrders.length
        ? []
        : filteredOrders.map((order) => order.id)
    );
  };

  const handleStatusChange = (orderId: string, newStatus: string) => {
    // In real app, this would update the backend
    const orderIndex = ordersData.findIndex((order) => order.id === orderId);
    if (orderIndex !== -1) {
      ordersData[orderIndex].status = newStatus;
    }
    applyFilters();

    toast.success(`Order ${orderId} status changed to ${newStatus}`);
  };

  const handleEditOrder = (order: (typeof ordersData)[0]) => {
    setEditingOrder(order);
  };

  const handleSaveOrder = (updatedOrder: (typeof ordersData)[0]) => {
    // In real app, this would update the backend
    const orderIndex = ordersData.findIndex(
      (order) => order.id === updatedOrder.id
    );
    if (orderIndex !== -1) {
      ordersData[orderIndex] = updatedOrder;
      setFilteredOrders([...ordersData]);
    }

    toast.success(
      `Order ${updatedOrder.orderNumber} has been successfully updated`
    );
  };

  const handleBulkStatusChange = (newStatus: string) => {
    selectedOrders.forEach((orderId) => {
      handleStatusChange(orderId, newStatus);
    });
    setSelectedOrders([]);
  };

  const handleBulkDelete = () => {
    // In real app, this would delete from backend
    toast.success(`${selectedOrders.length} orders would be deleted`);
    setSelectedOrders([]);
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
          {selectedOrders.length > 0 && (
            <div className="flex gap-2 mr-4">
              <Button
                onClick={() => handleBulkStatusChange("confirmed")}
                variant="outline"
                size="sm"
              >
                Mark Confirmed
              </Button>
              <Button
                onClick={() => handleBulkStatusChange("shipped")}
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
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={platformFilter ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Platform {platformFilter && `(${platformFilter})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("Facebook")}
                  >
                    Facebook
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("Instagram")}
                  >
                    Instagram
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("TikTok")}
                  >
                    TikTok
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePlatformFilter("FB Marketplace")}
                  >
                    FB Marketplace
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={statusFilter ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Status {statusFilter && `(${statusFilter})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("unconfirmed")}
                  >
                    Unconfirmed
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("confirmed")}
                  >
                    Confirmed
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("ready-to-ship")}
                  >
                    Ready to Ship
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("shipped")}
                  >
                    Shipped
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("delivered")}
                  >
                    Delivered
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleStatusFilter("fake-order")}
                  >
                    Fake Order
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant={partnerFilter ? "default" : "outline"}
                    size="sm"
                  >
                    <Filter className="mr-2 h-4 w-4" />
                    Partner {partnerFilter && `(${partnerFilter})`}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => handlePartnerFilter("Citypak")}
                  >
                    Citypak
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePartnerFilter("Pickme")}
                  >
                    Pickme
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handlePartnerFilter("Pickup")}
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
            <span>All Orders ({filteredOrders.length})</span>
            {selectedOrders.length > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                {selectedOrders.length} selected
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
                      checked={
                        selectedOrders.length === filteredOrders.length &&
                        filteredOrders.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Products</TableHead>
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
                {filteredOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-accent/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedOrders.includes(order.id)}
                        onCheckedChange={() => handleSelectOrder(order.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{order.orderNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.id}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{order.customer}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.customerPhone}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="max-w-xs truncate" title={order.products}>
                        {order.products}
                      </p>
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
                          handleStatusChange(order.id, status)
                        }
                      />
                    </TableCell>
                    <TableCell className="font-medium">
                      LKR {order.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="font-medium text-primary">
                      LKR {order.profit.toLocaleString()}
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
                      {order.date}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleEditOrder(order)}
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
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredOrders.length} of {ordersData.length} orders
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled>
            Next
          </Button>
        </div>
      </div>

      <EditOrderDialog
        open={editingOrder !== null}
        onOpenChange={(open) => !open && setEditingOrder(null)}
        order={editingOrder}
        onSave={handleSaveOrder}
      />
    </div>
  );
}
