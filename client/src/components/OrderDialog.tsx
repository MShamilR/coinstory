import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Edit, Save, X } from "lucide-react";
import type { TOrder, TOrderPlatform } from "@/types/order.d";
import { ORDER_PLATFORMS } from "@/types/order.d";
import { ORDER_DELIVERY_PARTNERS } from "@/types/order.d";
import type { TDeliveryPartner } from "@/types/order.d";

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

  useEffect(() => {
    if (order) {
      setFormData({ ...order });
      setIsEditing(false);
    }
  }, [order]);

  if (!order || !formData) return null;

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = () => {
    if (onSave && formData) {
      onSave(formData);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setFormData({ ...order });
    setIsEditing(false);
  };

  const updateField = (field: keyof TOrder, value: string | number) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 justify-between">
            <div className="flex items-center gap-3">
              Order #{order.orderNumber}
              {getStatusBadge(order.status)}
            </div>
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <Button
                  onClick={handleEdit}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Edit className="h-4 w-4" />
                  Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleSave}
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    Save
                  </Button>
                  <Button
                    onClick={handleCancel}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                  >
                    <X className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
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
                  {new Date(order.placedAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Platform
                </label>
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
                <label className="text-sm font-medium text-muted-foreground">
                  Cash on Delivery
                </label>
                <p className="text-sm">{order.isCOD ? "Yes" : "No"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Customer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Customer Name
                  </Label>
                  {isEditing ? (
                    <Input
                      value={formData.customerName}
                      onChange={(e) =>
                        updateField("customerName", e.target.value ?? "")
                      }
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-sm mt-1">{order.customerName || "N/A"}</p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Phone
                  </Label>
                  {isEditing ? (
                    <Input
                      value={formData.customerPhone ?? ""}
                      onChange={(e) => updateField("customerPhone", e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-sm font-mono mt-1">
                      {order.customerPhone || "N/A"}
                    </p>
                  )}
                </div>
              </div>
              {order.customerProfileUrl && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Profile URL
                  </label>
                  <p className="text-sm break-all">
                    <a
                      href={order.customerProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {order.customerProfileUrl}
                    </a>
                  </p>
                </div>
              )}
              {order.shippingLabelDetails && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Shipping Address
                  </label>
                  <p className="text-sm whitespace-pre-line">
                    {order.shippingLabelDetails}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Products */}
          {order.products && order.products.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Products ({order.products.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.products.map((product, index) => (
                    <div
                      key={product.id}
                      className="border rounded-lg p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">
                          #{index + 1} {product.name}
                        </h4>
                        <Badge variant="outline">{product.internalCode}</Badge>
                      </div>
                      <div className="grid gap-4 md:grid-cols-4 text-sm">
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
                          <label className="text-muted-foreground">Total</label>
                          <p className="font-medium">
                            LKR{" "}
                            {(
                              (product.unitPriceAtSale || 0) * product.quantity
                            ).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Status & Financial */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Status & Delivery */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Status & Delivery</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
                    Delivery Partner
                  </Label>
                  {isEditing ? (
                    <Select
                      value={formData.deliveryPartner}
                      onValueChange={(value) =>
                        updateField("deliveryPartner", value as TDeliveryPartner)
                      }
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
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
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Tracking Number
                  </Label>
                  {isEditing ? (
                    <Input
                      value={formData.trackingNumber ?? ""}
                      onChange={(e) =>
                        updateField("trackingNumber", e.target.value ?? "")
                      }
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-sm font-mono mt-1">
                      {order.trackingNumber || "N/A"}
                    </p>
                  )}
                </div>
                {order.dispatchWeight && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Weight
                    </label>
                    <p className="text-sm">{order.dispatchWeight}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Financial Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Financial Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Order Total
                  </Label>
                  <p className="text-lg font-semibold">
                    LKR {(order.orderTotal || 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    Delivery Charge
                  </label>
                  <p className="text-lg font-semibold">
                    LKR {(order.deliveryCharge || 0).toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Collection Amount
                  </Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={formData.collectionAmount ?? 0}
                      onChange={(e) =>
                        updateField(
                          "collectionAmount",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-lg font-semibold">
                      LKR {(order.collectionAmount || 0).toLocaleString()}
                    </p>
                  )}
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Profit
                  </Label>
                  {isEditing ? (
                    <Input
                      type="number"
                      value={formData.profitTotal ?? 0}
                      onChange={(e) =>
                        updateField("profitTotal", parseFloat(e.target.value) || 0)
                      }
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-lg font-semibold text-primary">
                      LKR {(order.profitTotal || 0).toLocaleString()}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Notes */}
          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line">{order.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* Bill Image */}
          {order.billImageUrl && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bill Image</CardTitle>
              </CardHeader>
              <CardContent>
                <img
                  src={order.billImageUrl}
                  alt="Order Bill"
                  className="max-w-full h-auto rounded-lg border"
                />
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}