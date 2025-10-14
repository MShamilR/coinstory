import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderStatusSelect } from "./OrderStatusSelect";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Edit,
  Save,
  X,
  Download,
  Undo2,
  PlusCircle,
  Minus,
  Image,
  Trash2,
} from "lucide-react";
import type {
  TOrder,
  TOrderPlatform,
  TOrderProductItem,
} from "@/types/order.d";
import { ORDER_PLATFORMS } from "@/types/order.d";
import { ORDER_DELIVERY_PARTNERS } from "@/types/order.d";
import type { TDeliveryPartner } from "@/types/order.d";
import {
  downloadInvoiceAsPDF,
  downloadInvoiceAsPNG,
} from "@/utils/invoiceGenerator";
import { ProductSearchInput } from "@/components/ProductSearchInput";
import { useUpdateOrderAction } from "@/hooks/action-hooks/order/use-update-order.action";
import { toast } from "sonner";
import { useCostsListAction } from "@/hooks/action-hooks/cost/use-costs-list.action";
import { useCosts } from "@/hooks/api-hooks/cost/use-costs-list.api";
import { COST_CATEGORIES } from "@/types/cost.d";
import { CostSearchInput } from "@/components/CostSearchInput";
import type { TCost } from "@/types/cost.d";

interface OrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: TOrder | null;
  onSave?: (order: TOrder) => void;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "CONFIRMED":
      return (
        <Badge className="bg-status-confirmed text-white">Confirmed</Badge>
      );
    case "SHIPPED":
      return (
        <Badge className="bg-status-shipped text-white">Ready to Ship</Badge>
      );
    case "RETURNED":
      return <Badge className="bg-status-shipped text-white">Shipped</Badge>;
    case "UNCONFIRMED":
      return (
        <Badge className="bg-status-unconfirmed text-white">Unconfirmed</Badge>
      );
    case "FAKE_ORDER":
      return <Badge className="bg-status-fake text-white">Fake Order</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getPlatformBadge = (platform: string) => {
  switch (platform) {
    case "FACEBOOK":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700">
          Facebook
        </Badge>
      );
    case "FACEBOOK_MARKETPLACE":
      return (
        <Badge variant="outline" className="bg-blue-50 text-blue-700">
          FB Marketplace
        </Badge>
      );
    case "INSTAGRAM":
      return (
        <Badge variant="outline" className="bg-pink-50 text-pink-700">
          Instagram
        </Badge>
      );
    case "TIKTOK":
      return (
        <Badge variant="outline" className="bg-black text-white">
          TikTok
        </Badge>
      );
    case "SEO":
      return (
        <Badge variant="outline" className="bg-green-50 text-green-700">
          SEO
        </Badge>
      );
    case "REFERRAL":
      return (
        <Badge variant="outline" className="bg-purple-50 text-purple-700">
          Referral
        </Badge>
      );
    case "OTHER":
      return <Badge variant="outline">Other</Badge>;
    default:
      return <Badge variant="outline">{platform}</Badge>;
  }
};

export function OrderDialog({
  open,
  onOpenChange,
  order,
  onSave,
}: OrderDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<TOrder | null>(null);
  const [showAddCost, setShowAddCost] = useState(false);
  const [showAssignCost, setShowAssignCost] = useState(false);
  const [costSearchValue, setCostSearchValue] = useState("");
  const [newCost, setNewCost] = useState({
    date: new Date().toISOString().split("T")[0],
    category: "INVENTORY" as keyof typeof COST_CATEGORIES,
    amount: "",
    description: "",
  });

  const { updateOrder, isUpdating } = useUpdateOrderAction();

  // Fetch costs linked to this specific order using API hook
  const { data: costsData } = useCosts({
    pagination: { page: 1, limit: 100 },
    filters: { orderId: order?.id },
  });

  const linkedCosts = costsData?.data || [];

  // Use action hook for cost operations (mutations only)
  const {
    createCost,
    updateCost,
    deleteCost,
    isCreating: isCreatingCost,
    isUpdating: isUpdatingCost,
    isDeleting: isDeletingCost,
  } = useCostsListAction({
    initialPageSize: 100,
  });

  useEffect(() => {
    if (order) {
      setFormData({ ...order });
      setIsEditing(false);
    }
  }, [order]);

  // Calculate totals automatically
  const calculations = useMemo(() => {
    if (!formData || !formData.products)
      return { orderTotal: 0, profitTotal: 0, collectionAmount: 0 };

    const orderTotal = formData.products.reduce((sum, product) => {
      return sum + product.unitPriceAtSale! * product.quantity;
    }, 0);

    const profitTotal = formData.products.reduce((sum, product) => {
      return (
        sum +
        (product.unitPriceAtSale! - product.unitPriceAtPurchase!) *
          product.quantity
      );
    }, 0);

    const collectionAmount = orderTotal + (formData.deliveryCharge || 0);

    return { orderTotal, profitTotal, collectionAmount };
  }, [formData?.products, formData?.deliveryCharge]);

  // Update formData when calculations change
  useEffect(() => {
    if (formData && isEditing) {
      setFormData((prev) =>
        prev
          ? {
              ...prev,
              orderTotal: calculations.orderTotal,
              profitTotal: calculations.profitTotal,
              collectionAmount: calculations.collectionAmount,
            }
          : null
      );
    }
  }, [calculations, isEditing]);

  if (!order || !formData) return null;

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (formData) {
      try {
        await updateOrder(formData);
        setIsEditing(false);
        if (onSave) {
          onSave(formData);
        }
      } catch (error) {
        // Error is handled by the hook
        console.error("Failed to update order:", error);
      }
    }
  };

  const handleCancel = () => {
    setFormData({ ...order });
    setIsEditing(false);
  };

  const updateField = (
    field: keyof TOrder,
    value: string | number | boolean | TOrderProductItem[]
  ) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const addProduct = () => {
    if (formData) {
      const newProduct: TOrderProductItem = {
        id: Date.now(),
        name: "",
        internalCode: "",
        quantity: 1,
        unitPriceAtSale: 0,
        unitPriceAtPurchase: 0,
        unitProfit: 0,
      };
      updateField("products", [...(formData.products || []), newProduct]);
    }
  };

  const removeProduct = (index: number) => {
    if (formData && formData.products) {
      const newProducts = formData.products.filter((_, i) => i !== index);
      updateField("products", newProducts);
    }
  };

  const updateProduct = (
    index: number,
    field: keyof TOrderProductItem,
    value: string | number
  ) => {
    if (formData && formData.products) {
      const newProducts = [...formData.products];
      newProducts[index] = { ...newProducts[index], [field]: value };
      updateField("products", newProducts);
    }
  };

  const handleDownloadInvoicePDF = () => {
    try {
      downloadInvoiceAsPDF(order);
      toast.success(
        `PDF Invoice for order ${order.orderNumber} is being prepared`
      );
    } catch {
      toast.error(
        `Failed to generate PDF invoice for order ${order.orderNumber}`
      );
    }
  };

  const handleDownloadInvoicePNG = async () => {
    try {
      await downloadInvoiceAsPNG(order);
      toast.success(
        `PNG Invoice for order ${order.orderNumber} has been downloaded`
      );
    } catch {
      toast.error(
        `Failed to generate PNG invoice for order ${order.orderNumber}`
      );
    }
  };

  const handleAddCost = async () => {
    if (!order?.id || !newCost.amount || parseFloat(newCost.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    try {
      await createCost({
        date: newCost.date,
        category: newCost.category,
        amount: parseFloat(newCost.amount),
        description: newCost.description,
        orderId: order.id,
      });

      setNewCost({
        date: new Date().toISOString().split("T")[0],
        category: "INVENTORY" as keyof typeof COST_CATEGORIES,
        amount: "",
        description: "",
      });
      setShowAddCost(false);
      toast.success("Cost added successfully");
    } catch {
      toast.error("Failed to add cost");
    }
  };

  const handleAssignCost = async (cost: TCost) => {
    if (!order?.id) return;

    try {
      await updateCost(cost.id, { orderId: order.id });
      setCostSearchValue("");
      setShowAssignCost(false);
      toast.success("Cost assigned successfully");
    } catch {
      toast.error("Failed to assign cost");
    }
  };

  const handleUnassignCost = async (costId: number) => {
    try {
      await updateCost(costId, { orderId: null as unknown as number });
      toast.success("Cost unassigned successfully");
    } catch {
      toast.error("Failed to unassign cost");
    }
  };

  const handleDeleteCost = async (costId: number) => {
    try {
      await deleteCost(costId);
      toast.success("Cost deleted successfully");
    } catch {
      toast.error("Failed to delete cost");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
            <span className="truncate">Order #{order.orderNumber}</span>
            <div className="hidden sm:block">
              {getStatusBadge(order.status)}
            </div>
          </DialogTitle>
          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              onClick={handleDownloadInvoicePDF}
              variant="outline"
              size="icon"
              className="h-7 w-7 sm:h-8 sm:w-8"
            >
              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button
              onClick={handleDownloadInvoicePNG}
              variant="outline"
              size="icon"
              className="h-7 w-7 sm:h-8 sm:w-8"
            >
              <Image className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            {!isEditing ? (
              <Button
                onClick={handleEdit}
                variant="outline"
                size="icon"
                className="h-7 w-7 sm:h-8 sm:w-8"
              >
                <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Button
                  onClick={handleSave}
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                >
                  <Save className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                >
                  <Undo2 className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </div>
            )}
            <Button
              onClick={() => onOpenChange(false)}
              variant="ghost"
              size="icon"
              className="h-7 w-7 sm:h-8 sm:w-8"
            >
              <X className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6">
          {/* Status Badge for Mobile */}
          <div className="block sm:hidden">{getStatusBadge(order.status)}</div>

          {/* Notes */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="text-base sm:text-lg">Notes</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {isEditing ? (
                <Textarea
                  value={formData.notes || ""}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Add any notes..."
                  rows={3}
                />
              ) : (
                <p className="text-sm whitespace-pre-line">
                  {order.notes || "No notes"}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="text-base sm:text-lg">
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4 sm:space-y-6">
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Order Number
                  </label>
                  <p className="text-sm font-mono">{order.orderNumber}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Order Date
                  </label>
                  <p className="text-sm">
                    {order.confirmedAt ? new Date(order.confirmedAt).toLocaleDateString() : "Not confirmed yet"}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Status
                </Label>
                {isEditing ? (
                  <div className="mt-1">
                    <OrderStatusSelect
                      currentStatus={formData.status}
                      onStatusChange={(status) => updateField("status", status)}
                    />
                  </div>
                ) : (
                  <div className="mt-1">{getStatusBadge(order.status)}</div>
                )}
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Platform
                </Label>
                {isEditing ? (
                  <Select
                    value={formData.platform}
                    onValueChange={(value) =>
                      updateField("platform", value as TOrderPlatform)
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(ORDER_PLATFORMS).map((platform) => (
                        <SelectItem key={platform} value={platform}>
                          {platform}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <div className="mt-1">{getPlatformBadge(order.platform)}</div>
                )}
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Customer Profile URL
                </Label>
                {isEditing ? (
                  <Input
                    value={formData.customerProfileUrl || ""}
                    onChange={(e) =>
                      updateField("customerProfileUrl", e.target.value)
                    }
                    className="mt-1"
                    placeholder="Customer profile URL"
                  />
                ) : (
                  <div className="mt-1">
                    {order.customerProfileUrl ? (
                      <a
                        href={order.customerProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm break-all"
                      >
                        {order.customerProfileUrl}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">N/A</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Delivery Details */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="text-base sm:text-lg">
                Delivery Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3 sm:space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Customer Name, Address, Phone Number
                </Label>
                {isEditing ? (
                  <Textarea
                    value={formData.shippingLabelDetails || ""}
                    onChange={(e) =>
                      updateField("shippingLabelDetails", e.target.value)
                    }
                    className="mt-1"
                    rows={4}
                    placeholder="Enter customer name, full address, and phone number"
                  />
                ) : (
                  <p className="text-sm whitespace-pre-line mt-1">
                    {order.shippingLabelDetails || "N/A"}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Products */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="flex items-center justify-between text-base sm:text-lg">
                <span>Products ({formData.products?.length || 0})</span>
                {isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addProduct}
                    className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-7 sm:h-8"
                  >
                    <PlusCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Add Product</span>
                    <span className="sm:hidden">Add</span>
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3 sm:space-y-4">
                {formData.products?.map((product, index) => (
                  <div
                    key={product.id || index}
                    className="border rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm sm:text-base">
                        #{index + 1}
                      </h4>
                      {isEditing &&
                        formData.products &&
                        formData.products.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeProduct(index)}
                            className="text-destructive hover:text-destructive h-6 w-6 sm:h-8 sm:w-8"
                          >
                            <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                    </div>

                    {isEditing ? (
                      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Product Name *</Label>
                          <ProductSearchInput
                            value={product.name}
                            onChange={(value) =>
                              updateProduct(index, "name", value)
                            }
                            onProductSelect={(selectedProduct) => {
                              updateProduct(
                                index,
                                "name",
                                selectedProduct.name
                              );
                              updateProduct(
                                index,
                                "internalCode",
                                selectedProduct.internalCode
                              );
                              updateProduct(
                                index,
                                "unitPriceAtSale",
                                parseFloat(selectedProduct.unitPriceAtSale)
                              );
                              updateProduct(
                                index,
                                "unitPriceAtPurchase",
                                parseFloat(selectedProduct.unitPriceAtPurchase)
                              );
                            }}
                            placeholder="Enter product name"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Internal Code *</Label>
                          <Input
                            type="text"
                            value={product.internalCode}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "internalCode",
                                e.target.value
                              )
                            }
                            placeholder="Internal code"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Selling Price (LKR)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={product.unitPriceAtSale}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "unitPriceAtSale",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            placeholder="0.00"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Cost Price (LKR)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={product.unitPriceAtPurchase}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "unitPriceAtPurchase",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            placeholder="0.00"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Quantity *</Label>
                          <Input
                            type="number"
                            min="1"
                            value={product.quantity}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "quantity",
                                parseInt(e.target.value) || 1
                              )
                            }
                            placeholder="1"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Total</Label>
                          <Input
                            type="text"
                            value={`LKR ${(
                              (product.unitPriceAtSale || 0) * product.quantity
                            ).toLocaleString()}`}
                            disabled
                          />
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{product.name}</h4>
                          <Badge variant="outline">
                            {product.internalCode}
                          </Badge>
                        </div>
                        <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-4 text-xs sm:text-sm">
                          <div>
                            <label className="text-muted-foreground">
                              Quantity
                            </label>
                            <p className="font-medium">{product.quantity}</p>
                          </div>
                          <div>
                            <label className="text-muted-foreground">
                              Sale Price
                            </label>
                            <p className="font-medium">
                              LKR{" "}
                              {(product.unitPriceAtSale || 0).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <label className="text-muted-foreground">
                              Cost Price
                            </label>
                            <p className="font-medium">
                              LKR{" "}
                              {(
                                product.unitPriceAtPurchase || 0
                              ).toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <label className="text-muted-foreground">
                              Total
                            </label>
                            <p className="font-medium">
                              LKR{" "}
                              {(
                                (product.unitPriceAtSale || 0) *
                                product.quantity
                              ).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {(!formData.products || formData.products.length === 0) && (
                  <p className="text-center text-muted-foreground py-4">
                    No products added
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Delivery Details Continued */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="text-base sm:text-lg">
                Additional Delivery Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3 sm:space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Delivery Partner
                </Label>
                {isEditing ? (
                  <Select
                    value={formData.deliveryPartner || ""}
                    onValueChange={(value) =>
                      updateField("deliveryPartner", value as TDeliveryPartner)
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select delivery partner" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(ORDER_DELIVERY_PARTNERS).map((partner) => (
                        <SelectItem key={partner} value={partner}>
                          {partner}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm capitalize mt-1">
                    {order.deliveryPartner || "N/A"}
                  </p>
                )}
              </div>

              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Weight (Optional)
                  </Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={formData.dispatchWeight ?? ""}
                      onChange={(e) =>
                        updateField(
                          "dispatchWeight",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="mt-1"
                      placeholder="Package weight"
                    />
                  ) : (
                    <p className="text-sm mt-1">
                      {order.dispatchWeight || "N/A"}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Tracking/Reference Number (Optional)
                  </Label>
                  {isEditing ? (
                    <Input
                      value={formData.trackingNumber ?? ""}
                      onChange={(e) =>
                        updateField("trackingNumber", e.target.value ?? "")
                      }
                      className="mt-1"
                      placeholder="Tracking/Reference number"
                    />
                  ) : (
                    <p className="text-sm font-mono mt-1">
                      {order.trackingNumber || "N/A"}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Is Cash on Delivery?
                </Label>
                {isEditing ? (
                  <Select
                    value={formData.isCOD ? "true" : "false"}
                    onValueChange={(value) =>
                      updateField("isCOD", value === "true")
                    }
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm mt-1">{order.isCOD ? "Yes" : "No"}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Financial Details */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="text-base sm:text-lg">
                Financial Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Order Total (LKR)
                </Label>
                <Input
                  disabled
                  type="text"
                  value={`LKR ${(formData.orderTotal ?? 0).toLocaleString()}`}
                  className="mt-1 bg-muted"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Delivery Charge (LKR)
                </Label>
                {isEditing ? (
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.deliveryCharge ?? 0}
                    onChange={(e) =>
                      updateField(
                        "deliveryCharge",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="mt-1"
                    placeholder="0.00"
                  />
                ) : (
                  <Input
                    disabled
                    type="text"
                    value={`LKR ${(
                      order.deliveryCharge ?? 0
                    ).toLocaleString()}`}
                    className="mt-1"
                  />
                )}
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Collect From Recipient (LKR)
                </Label>
                <Input
                  disabled
                  type="text"
                  value={`LKR ${(
                    Number(formData.orderTotal || 0) +
                    Number(formData.deliveryCharge || 0)
                  ).toLocaleString()}`}
                  className="mt-1 bg-muted"
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Your Profit on this order (LKR)
                </Label>
                <Input
                  disabled
                  type="text"
                  value={`LKR ${(formData.profitTotal ?? 0).toLocaleString()}`}
                  className="mt-1 bg-muted"
                />
              </div>
            </CardContent>
          </Card>

          {/* Linked Costs */}
          <Card className="gap-3">
            <CardHeader className="pb-1 sm:pb-2">
              <CardTitle className="flex items-center justify-between text-base sm:text-lg">
                <span>Linked Costs ({linkedCosts.length})</span>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAssignCost(!showAssignCost)}
                    className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-7 sm:h-8"
                  >
                    <PlusCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Assign Cost</span>
                    <span className="sm:hidden">Assign</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddCost(!showAddCost)}
                    className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm h-7 sm:h-8"
                  >
                    <PlusCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span className="hidden sm:inline">Add Cost</span>
                    <span className="sm:hidden">Add</span>
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {showAssignCost && (
                <div className="border rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4 mb-4 bg-muted">
                  <h4 className="font-medium text-sm sm:text-base">
                    Assign Existing Cost
                  </h4>
                  <div className="space-y-2">
                    <Label>Search and select a cost</Label>
                    <CostSearchInput
                      value={costSearchValue}
                      onChange={setCostSearchValue}
                      onCostSelect={handleAssignCost}
                      excludeCostIds={linkedCosts.map((c) => c.id)}
                      placeholder="Search unlinked costs..."
                    />
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowAssignCost(false);
                        setCostSearchValue("");
                      }}
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {showAddCost && (
                <div className="border rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4 mb-4 bg-muted">
                  <h4 className="font-medium text-sm sm:text-base">
                    Add New Cost
                  </h4>
                  <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input
                        type="date"
                        value={newCost.date}
                        onChange={(e) =>
                          setNewCost({ ...newCost, date: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Select
                        value={newCost.category}
                        onValueChange={(value) =>
                          setNewCost({
                            ...newCost,
                            category: value as keyof typeof COST_CATEGORIES,
                          })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(COST_CATEGORIES).map(
                            ([key, value]) => (
                              <SelectItem key={key} value={value}>
                                {key.charAt(0) + key.slice(1).toLowerCase()}
                              </SelectItem>
                            )
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Amount (LKR)</Label>
                      <Input
                        type="text"
                        value={newCost.amount}
                        onChange={(e) => {
                          // Allow only numbers and one decimal point
                          let value = e.target.value.replace(/[^\d.]/g, "");
                          const parts = value.split(".");
                          if (parts.length > 2) {
                            value = parts[0] + "." + parts.slice(1).join("");
                          }
                          // Limit to 2 decimal places
                          if (parts.length === 2 && parts[1].length > 2) {
                            value = parts[0] + "." + parts[1].substring(0, 2);
                          }
                          setNewCost({
                            ...newCost,
                            amount: value,
                          });
                        }}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <Label>Description</Label>
                      <Textarea
                        value={newCost.description}
                        onChange={(e) =>
                          setNewCost({
                            ...newCost,
                            description: e.target.value,
                          })
                        }
                        placeholder="Cost description..."
                        rows={2}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowAddCost(false)}
                      size="sm"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      onClick={handleAddCost}
                      disabled={isCreatingCost}
                      size="sm"
                    >
                      {isCreatingCost ? "Adding..." : "Add Cost"}
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-3 sm:space-y-4">
                {linkedCosts.map((cost) => (
                  <div
                    key={cost.id}
                    className="border rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm sm:text-base">
                        {cost.category.charAt(0) +
                          cost.category.slice(1).toLowerCase()}
                      </h4>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          LKR {cost.amount.toLocaleString()}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUnassignCost(cost.id)}
                          disabled={isUpdatingCost}
                          className="text-orange-600 hover:text-orange-700 h-6 w-6 sm:h-8 sm:w-8"
                          title="Unassign cost from this order"
                        >
                          <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteCost(cost.id)}
                          disabled={isDeletingCost}
                          className="text-destructive hover:text-destructive h-6 w-6 sm:h-8 sm:w-8"
                          title="Delete cost permanently"
                        >
                          <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-3 text-xs sm:text-sm">
                      <div>
                        <label className="text-muted-foreground">Date</label>
                        <p className="font-medium">
                          {new Date(cost.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div>
                        <label className="text-muted-foreground">Amount</label>
                        <p className="font-medium">
                          LKR {cost.amount.toLocaleString()}
                        </p>
                      </div>
                      <div className="sm:col-span-1 col-span-2">
                        <label className="text-muted-foreground">
                          Description
                        </label>
                        <p
                          className="font-medium truncate"
                          title={cost.description}
                        >
                          {cost.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {linkedCosts.length === 0 &&
                  !showAddCost &&
                  !showAssignCost && (
                    <p className="text-center text-muted-foreground py-4">
                      No costs linked to this order
                    </p>
                  )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Full-width Save Button in Edit Mode */}
        {isEditing && (
          <div className="border-t pt-4 sm:pt-6 mt-4 sm:mt-6">
            <Button
              onClick={handleSave}
              disabled={isUpdating}
              className="w-full h-10 sm:h-12 text-base sm:text-lg font-semibold"
              size="lg"
            >
              <Save className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              {isUpdating ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
