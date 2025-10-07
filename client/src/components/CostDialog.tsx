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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Edit, Save, X, Undo2, Minus } from "lucide-react";
import type { TCost, TCostCategory } from "@/types/cost.d";
import { COST_CATEGORIES } from "@/types/cost.d";
import { toast } from "sonner";
import { useSearchOrders } from "@/hooks/api-hooks/order/use-search-orders.api";
import { useUpdateCost } from "@/hooks/api-hooks/cost/use-update-cost.api";
import { useQueryClient } from "@tanstack/react-query";

interface CostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cost: TCost | null;
  onSave?: (cost: TCost) => void;
  mode?: "create" | "edit";
}

const getCategoryBadge = (category: string) => {
  switch (category) {
    case "INVENTORY":
      return <Badge className="bg-blue-100 text-blue-800">Inventory</Badge>;
    case "MARKETING":
      return <Badge className="bg-purple-100 text-purple-800">Marketing</Badge>;
    case "SHIPPING":
      return <Badge className="bg-green-100 text-green-800">Shipping</Badge>;
    case "PACKAGING":
      return <Badge className="bg-yellow-100 text-yellow-800">Packaging</Badge>;
    case "UTILITIES":
      return <Badge className="bg-orange-100 text-orange-800">Utilities</Badge>;
    case "RENT":
      return <Badge className="bg-red-100 text-red-800">Rent</Badge>;
    case "SALARIES":
      return <Badge className="bg-indigo-100 text-indigo-800">Salaries</Badge>;
    case "EQUIPMENT":
      return <Badge className="bg-gray-100 text-gray-800">Equipment</Badge>;
    case "SOFTWARE":
      return <Badge className="bg-cyan-100 text-cyan-800">Software</Badge>;
    case "MISCELLANEOUS":
      return <Badge className="bg-pink-100 text-pink-800">Miscellaneous</Badge>;
    default:
      return <Badge variant="secondary">{category}</Badge>;
  }
};

export function CostDialog({
  open,
  onOpenChange,
  cost,
  onSave,
  mode = "edit",
}: CostDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<TCost | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSearch, setOrderSearch] = useState("");

  const queryClient = useQueryClient();

  // Fetch orders for linking with search
  const { data: searchResults } = useSearchOrders(orderSearch);

  // Update cost mutation
  const updateCostMutation = useUpdateCost({
    mutationConfig: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["costs"] });
        queryClient.invalidateQueries({ queryKey: ["cost"] });
      },
    },
  });

  useEffect(() => {
    if (mode === "create") {
      const newCost: TCost = {
        id: 0,
        date: new Date().toISOString().split("T")[0],
        category: "MISCELLANEOUS",
        amount: 0,
        description: "",
        createdBy: "user",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setFormData(newCost);
      setIsEditing(true);
    } else if (cost) {
      setFormData({ ...cost });
      setIsEditing(false);
    }
  }, [cost, mode]);

  if (!formData) return null;

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (formData) {
      if (!formData.description.trim()) {
        toast.error("Please enter a description");
        return;
      }

      if (formData.amount <= 0) {
        toast.error("Please enter a valid amount");
        return;
      }

      try {
        setIsSubmitting(true);

        const costToSave = {
          ...formData,
          updatedAt: new Date().toISOString(),
        };

        setIsEditing(false);
        if (onSave) {
          onSave(costToSave);
        }

        if (mode === "create") {
          onOpenChange(false);
        }
      } catch (error) {
        console.error("Failed to save cost:", error);
        toast.error("Failed to save cost");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleCancel = () => {
    if (mode === "create") {
      onOpenChange(false);
    } else if (cost) {
      setFormData({ ...cost });
      setIsEditing(false);
    }
  };

  const updateField = (
    field: keyof TCost,
    value: string | number | undefined
  ) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const title =
    mode === "create" ? "Add New Cost" : `Cost Entry #${formData.id}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2 text-sm sm:text-base">
            <span className="truncate">{title}</span>
            {mode !== "create" && !isEditing && (
              <div className="hidden sm:block">
                {getCategoryBadge(formData.category)}
              </div>
            )}
          </DialogTitle>
          <div className="flex items-center gap-1 sm:gap-2">
            {mode === "create" ? (
              // Create mode: Only show close button
              <Button
                onClick={() => onOpenChange(false)}
                variant="ghost"
                size="icon"
                className="h-7 w-7 sm:h-8 sm:w-8"
              >
                <X className="h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            ) : !isEditing ? (
              // View mode: Show edit and close buttons
              <>
                <Button
                  onClick={handleEdit}
                  variant="outline"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                >
                  <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
                <Button
                  onClick={() => onOpenChange(false)}
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                >
                  <X className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </>
            ) : (
              // Edit mode: Show save, cancel, and close buttons
              <>
                <Button
                  onClick={handleSave}
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  disabled={isSubmitting}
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
                <Button
                  onClick={() => onOpenChange(false)}
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                >
                  <X className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-6">
          {/* Category Badge for Mobile */}
          {mode !== "create" && (
            <div className="block sm:hidden">
              {getCategoryBadge(formData.category)}
            </div>
          )}

          {/* Cost Details */}
          <Card>
            {/* <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="text-base sm:text-lg">Cost Details</CardTitle>
            </CardHeader> */}
            <CardContent className="pt-0 space-y-4 sm:space-y-6">
              <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Date *
                  </Label>
                  {isEditing ? (
                    <Input
                      type="date"
                      value={formData.date}
                      onChange={(e) => updateField("date", e.target.value)}
                      className="mt-1"
                    />
                  ) : (
                    <p className="text-sm mt-1">
                      {new Date(formData.date).toLocaleDateString()}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-sm font-medium text-muted-foreground">
                    Category *
                  </Label>
                  {isEditing ? (
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        updateField("category", value as TCostCategory)
                      }
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(COST_CATEGORIES).map(([key, value]) => (
                          <SelectItem key={key} value={value}>
                            {key.charAt(0) + key.slice(1).toLowerCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <div className="mt-1">
                      {getCategoryBadge(formData.category)}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Amount (LKR) *
                </Label>
                {isEditing ? (
                  <Input
                    type="text"
                    value={formData.amount || ""}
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
                      updateField("amount", parseFloat(value) || 0);
                    }}
                    className="mt-1"
                    placeholder="0.00"
                  />
                ) : (
                  <p className="text-sm font-medium mt-1">
                    LKR {formData.amount.toLocaleString()}
                  </p>
                )}
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Description *
                </Label>
                {isEditing ? (
                  <Textarea
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Enter description for this cost..."
                    rows={3}
                    className="mt-1"
                  />
                ) : (
                  <p className="text-sm whitespace-pre-line mt-1">
                    {formData.description || "No description"}
                  </p>
                )}
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Linked Order (Optional)
                </Label>
                {formData.order ? (
                  <div className="mt-1 flex items-center gap-2">
                    <Badge
                      variant="outline"
                      className="bg-blue-50 text-blue-700"
                    >
                      Order #{formData.order.orderNumber}
                    </Badge>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-6 w-6"
                      onClick={async () => {
                        if (mode === "create") {
                          // In create mode, just update local state
                          setFormData((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  orderId: undefined,
                                  order: undefined,
                                }
                              : null
                          );
                          setOrderSearch("");
                        } else {
                          // In edit mode, persist immediately
                          try {
                            await updateCostMutation.mutateAsync({
                              id: formData.id,
                              updates: { orderId: null as unknown as number },
                            });
                            setFormData((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    orderId: undefined,
                                    order: undefined,
                                  }
                                : null
                            );
                            setOrderSearch("");
                            toast.success("Order unassigned successfully");
                          } catch {
                            toast.error("Failed to unassign order");
                          }
                        }
                      }}
                      disabled={
                        mode !== "create" && updateCostMutation.isPending
                      }
                      title="Unassign order"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="relative mt-1">
                    <Input
                      placeholder="Search orders by number, customer name, or phone..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full pr-8"
                    />
                    {orderSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setOrderSearch("");
                        }}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                    {orderSearch.length >= 2 &&
                      searchResults &&
                      searchResults.length > 0 && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                          {searchResults.map((order) => (
                            <div
                              key={order.id}
                              className="px-3 py-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                              onClick={async () => {
                                if (mode === "create") {
                                  // In create mode, just update local state
                                  setFormData((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          orderId: order.id,
                                          order: {
                                            id: order.id,
                                            orderNumber: order.orderNumber,
                                          },
                                        }
                                      : null
                                  );
                                  setOrderSearch("");
                                } else {
                                  // In edit mode, persist immediately
                                  try {
                                    await updateCostMutation.mutateAsync({
                                      id: formData.id,
                                      updates: { orderId: order.id },
                                    });
                                    setFormData((prev) =>
                                      prev
                                        ? {
                                            ...prev,
                                            orderId: order.id,
                                            order: {
                                              id: order.id,
                                              orderNumber: order.orderNumber,
                                            },
                                          }
                                        : null
                                    );
                                    setOrderSearch("");
                                    toast.success("Order linked successfully");
                                  } catch {
                                    toast.error("Failed to link order");
                                  }
                                }
                              }}
                            >
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-semibold text-sm">
                                    Order #{order.orderNumber}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={
                                      order.status === "CONFIRMED"
                                        ? "bg-green-50 text-green-700"
                                        : order.status === "SHIPPED"
                                        ? "bg-blue-50 text-blue-700"
                                        : order.status === "UNCONFIRMED"
                                        ? "bg-yellow-50 text-yellow-700"
                                        : "bg-gray-50 text-gray-700"
                                    }
                                  >
                                    {order.status}
                                  </Badge>
                                </div>
                                <div className="text-xs text-gray-600 mb-1">
                                  <span className="font-medium">
                                    {order.customerName}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                  <Badge
                                    variant="outline"
                                    className="text-xs px-2 py-0"
                                  >
                                    {order.platform}
                                  </Badge>
                                  <span className="font-semibold text-primary">
                                    LKR {order.orderTotal?.toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    {orderSearch.length >= 2 &&
                      (!searchResults || searchResults.length === 0) && (
                        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg">
                          <div className="px-3 py-2 text-sm text-muted-foreground">
                            No orders found
                          </div>
                        </div>
                      )}
                  </div>
                )}
              </div>

              {mode !== "create" && (
                <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">
                      Created At
                    </label>
                    <p className="text-sm mt-1">
                      {new Date(formData.createdAt).toLocaleString()}
                    </p>
                  </div>
                  {formData.updatedAt && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">
                        Last Updated
                      </label>
                      <p className="text-sm mt-1">
                        {new Date(formData.updatedAt).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Full-width Save Button in Edit Mode */}
        {isEditing && (
          <div className="border-t pt-4 sm:pt-6 mt-4 sm:mt-6">
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className="w-full h-10 sm:h-12 text-base sm:text-lg font-semibold"
              size="lg"
            >
              <Save className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
              {isSubmitting
                ? "Saving..."
                : mode === "create"
                ? "Add Cost"
                : "Save Changes"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
