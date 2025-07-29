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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { OrderStatusSelect } from "./OrderStatusSelect";

interface Order {
  id: string;
  orderNumber: string;
  customer: string;
  customerPhone: string;
  products: string;
  platform: string;
  status: string;
  amount: number;
  deliveryPartner: string;
  trackingNumber: string;
  date: string;
  profit: number;
}

interface EditOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
  onSave: (order: Order) => void;
}

const platforms = [
  "Facebook",
  "Instagram",
  "TikTok",
  "FB Marketplace",
  "WhatsApp",
];
const deliveryPartners = ["Citypak", "Pickme", "Pickup", "Direct Delivery"];

export function EditOrderDialog({
  open,
  onOpenChange,
  order,
  onSave,
}: EditOrderDialogProps) {
  const [formData, setFormData] = useState<Order | null>(null);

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

  const updateField = (field: keyof Order, value: string | number) => {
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
                value={formData.customer}
                onChange={(e) => updateField("customer", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Customer Phone</Label>
              <Input
                id="phone"
                value={formData.customerPhone}
                onChange={(e) => updateField("customerPhone", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="products">Products</Label>
            <Textarea
              id="products"
              value={formData.products}
              onChange={(e) => updateField("products", e.target.value)}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Platform</Label>
              <Select
                value={formData.platform}
                onValueChange={(value) => updateField("platform", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {platforms.map((platform) => (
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
                value={formData.amount}
                onChange={(e) =>
                  updateField("amount", parseFloat(e.target.value) || 0)
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profit">Profit (LKR)</Label>
              <Input
                id="profit"
                type="number"
                value={formData.profit}
                onChange={(e) =>
                  updateField("profit", parseFloat(e.target.value) || 0)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Delivery Partner</Label>
              <Select
                value={formData.deliveryPartner}
                onValueChange={(value) => updateField("deliveryPartner", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {deliveryPartners.map((partner) => (
                    <SelectItem key={partner} value={partner}>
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
                value={formData.trackingNumber}
                onChange={(e) => updateField("trackingNumber", e.target.value)}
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
