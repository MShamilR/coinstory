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
import type { TOrder, TOrderPlatform } from "@/types/order.d";
import { ORDER_PLATFORMS } from "@/types/order.d";
import { ORDER_DELIVERY_PARTNERS } from "@/types/order.d";
import type { TDeliveryPartner } from "@/types/order.d";

type EditOrderDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: TOrder | null;
  onSave: (order: TOrder) => void;
};

export function EditOrderDialog({
  open,
  onOpenChange,
  order,
  onSave,
}: EditOrderDialogProps) {
  const [formData, setFormData] = useState<TOrder | null>(null);

  useEffect(() => {
    if (order) {
      setFormData({ ...order });
    }
  }, [order]);

  if (!formData) return null;

  const handleSave = () => {
    onSave(formData);
    onOpenChange(false);
  };

  const updateField = (field: keyof TOrder, value: string | number) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Order - {order?.orderNumber}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="customer">Customer Name</Label>
              <Input
                id="customer"
                value={formData.customerName}
                onChange={(e) =>
                  updateField("customerName", e.target.value ?? "")
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Customer Phone</Label>
              <Input
                id="phone"
                value={formData.customerPhone ?? ""}
                onChange={(e) => updateField("customerPhone", e.target.value)}
              />
            </div>
          </div>

          {/* Products Section - Read Only Display */}
          {formData.products && formData.products.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Products ({formData.products.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {formData.products.map((product, index) => (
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select
                value={formData.platform}
                onValueChange={(value) =>
                  updateField("platform", value as TOrderPlatform)
                }
              >
                <SelectTrigger>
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
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <OrderStatusSelect
                currentStatus={formData.status}
                onStatusChange={(status) => updateField("status", status)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Amount (LKR)</Label>
              <Input
                id="amount"
                type="number"
                value={formData.collectionAmount ?? 0}
                onChange={(e) =>
                  updateField(
                    "collectionAmount",
                    parseFloat(e.target.value) || 0
                  )
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profit">Profit (LKR)</Label>
              <Input
                id="profit"
                type="number"
                value={formData.profitTotal ?? 0}
                onChange={(e) =>
                  updateField("profitTotal", parseFloat(e.target.value) || 0)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Delivery Partner</Label>
              <Select
                value={formData.deliveryPartner}
                onValueChange={(value) =>
                  updateField("deliveryPartner", value as TDeliveryPartner)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(ORDER_DELIVERY_PARTNERS).map((partner) => (
                    <SelectItem key={partner} value={formData.deliveryPartner!}>
                      {partner}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="tracking">Tracking Number</Label>
              <Input
                id="tracking"
                value={formData.trackingNumber ?? ""}
                onChange={(e) =>
                  updateField("trackingNumber", e.target.value ?? "")
                }
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
