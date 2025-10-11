import { useState } from "react";
import { Minus, PlusCircle, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { useCreateOrderForm } from "@/hooks/action-hooks/order/use-create-order.action";
import { ProductSearchInput } from "@/components/ProductSearchInput";
import {
  ORDER_STATUSES,
  ORDER_PLATFORMS,
  ORDER_DELIVERY_PARTNERS,
  type TOrderStatus,
  type TOrderPlatform,
  type TDeliveryPartner,
} from "@/types/order.d";

const statusOptions = [
  { value: ORDER_STATUSES.UNCONFIRMED, label: "Unconfirmed" },
  { value: ORDER_STATUSES.CONFIRMED, label: "Confirmed" },
  { value: ORDER_STATUSES.SHIPPED, label: "Shipped" },
  { value: ORDER_STATUSES.RETURNED, label: "Returned" },
  { value: ORDER_STATUSES.FAKE_ORDER, label: "Fake Order" },
];

const platformOptions = [
  { value: ORDER_PLATFORMS.FACEBOOK, label: "Facebook" },
  { value: ORDER_PLATFORMS.FACEBOOK_MARKETPLACE, label: "FB Marketplace" },
  { value: ORDER_PLATFORMS.INSTAGRAM, label: "Instagram" },
  { value: ORDER_PLATFORMS.TIKTOK, label: "TikTok" },
  { value: ORDER_PLATFORMS.SEO, label: "SEO" },
  { value: ORDER_PLATFORMS.REFERRAL, label: "Referral" },
  { value: ORDER_PLATFORMS.OTHER, label: "Other" },
];

const deliveryPartnerOptions = [
  { value: "citypak", label: "Citypak" },
  { value: ORDER_DELIVERY_PARTNERS.PICKME, label: "Pickme" },
  { value: ORDER_DELIVERY_PARTNERS.PICKUP, label: "Pickup" },
  { value: ORDER_DELIVERY_PARTNERS.OTHER, label: "Other" },
];

type OrderFormProps = {
  onSuccess?: () => void;
};

export function OrderForm({ onSuccess }: OrderFormProps = {}) {
  const [showCommas, setShowCommas] = useState(true);

  const {
    form,
    errors,
    hasAttemptedSubmit,
    isCreating,
    products,
    // orderDate,
    handleSubmit,
    // Only keep complex operations in hook
    addProduct,
    removeProduct,
  } = useCreateOrderForm({
    onSuccess,
  });

  // Helper function to check if field has error and should show error styling
  const hasFieldError = (fieldName: string) => {
    return hasAttemptedSubmit && errors[fieldName as keyof typeof errors];
  };

  // Helper function to format numbers with or without commas
  const formatNumber = (value: number | undefined) => {
    if (value === undefined || isNaN(value)) return "";
    return showCommas ? value.toLocaleString() : value.toString();
  };

  return (
    <div className="mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Create New Order</h1>
        <p className="text-muted-foreground mt-2">
          Fill in the order details below
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Order Status */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Order Status
              <span className="text-destructive">*</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              defaultValue="UNCONFIRMED"
              onValueChange={(value) =>
                form.setValue("status", value as TOrderStatus)
              }
              className="grid grid-cols-2 md:grid-cols-3 gap-4"
            >
              {statusOptions.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label htmlFor={option.value} className="font-normal">
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Customer Information */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Customer Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="shippingLabelDetails">
                Customer Name, Address, Phone Number
                <span className="text-destructive ml-1">*</span>
              </Label>
              <Textarea
                id="shippingLabelDetails"
                {...form.register("shippingLabelDetails", {
                  required: "Customer details are required",
                })}
                placeholder="Enter customer name, full address, and phone number"
                rows={4}
              />
              {errors.shippingLabelDetails && (
                <p className="text-sm text-destructive">
                  {errors.shippingLabelDetails.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerUrl">Customer URL (Optional)</Label>
              <Input
                id="customerUrl"
                {...form.register("customerProfileUrl")}
                placeholder="Customer profile URL"
              />
            </div>
          </CardContent>
        </Card>

        {/* Products Ordered */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>
                Products Ordered
                <span className="text-destructive ml-1">*</span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addProduct}
                className="flex items-center gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Add Product
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {products.map((field, index) => (
              <div
                key={field.id || index}
                className="p-4 border border-border rounded-lg space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">#{index + 1}</h4>
                  {products.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeProduct(index)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor={`product-name-${index}`}>
                      Product Name
                      <span className="text-destructive ml-1">*</span>
                    </Label>
                    <ProductSearchInput
                      value={form.watch(`products.${index}.name`) || ""}
                      onChange={(value) =>
                        form.setValue(`products.${index}.name`, value)
                      }
                      onProductSelect={(product) => {
                        form.setValue(`products.${index}.name`, product.name);
                        form.setValue(
                          `products.${index}.internalCode`,
                          product.internalCode
                        );
                        form.setValue(
                          `products.${index}.unitPriceAtSale`,
                          parseFloat(product.unitPriceAtSale)
                        );
                        form.setValue(
                          `products.${index}.unitPriceAtPurchase`,
                          parseFloat(product.unitPriceAtPurchase)
                        );
                      }}
                      placeholder="Enter product name"
                    />
                    <input
                      type="hidden"
                      {...form.register(`products.${index}.name` as const, {
                        required: "Product name is required",
                      })}
                    />
                    {errors.products?.[index]?.name && (
                      <p className="text-sm text-destructive">
                        {errors.products[index]?.name?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`product-price-${index}`}>
                      Item Selling Price (LKR)
                    </Label>
                    <Input
                      type="text"
                      {...form.register(
                        `products.${index}.unitPriceAtSale` as const,
                        {
                          valueAsNumber: true,
                          onChange: (e) => {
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
                            e.target.value = value;
                          },
                          setValueAs: (value) => parseFloat(value) || 0,
                        }
                      )}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`product-purchase-price-${index}`}>
                      Cost of Item (LKR)
                    </Label>
                    <Input
                      type="text"
                      {...form.register(
                        `products.${index}.unitPriceAtPurchase` as const,
                        {
                          valueAsNumber: true,
                          onChange: (e) => {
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
                            e.target.value = value;
                          },
                          setValueAs: (value) => parseFloat(value) || 0,
                        }
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`product-quantity-${index}`}>
                      Quantity
                      <span className="text-destructive ml-1">*</span>
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      {...form.register(`products.${index}.quantity` as const, {
                        required: "Quantity is required",
                        valueAsNumber: true,
                        min: {
                          value: 1,
                          message: "Quantity must be at least 1",
                        },
                      })}
                      placeholder="1"
                    />
                    {errors.products?.[index]?.quantity && (
                      <p className="text-sm text-destructive">
                        {errors.products[index]?.quantity?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Platform & Bill */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Platform & Documentation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>
                Platform
                <span className="text-destructive ml-1">*</span>
              </Label>
              <RadioGroup
                defaultValue="FACEBOOK_MARKETPLACE"
                onValueChange={(value) =>
                  form.setValue("platform", value as TOrderPlatform)
                }
                className="grid grid-cols-2 md:grid-cols-3 gap-4"
              >
                {platformOptions.map((option) => (
                  <div
                    key={option.value}
                    className="flex items-center space-x-2"
                  >
                    <RadioGroupItem
                      value={option.value}
                      id={`platform-${option.value}`}
                    />
                    <Label
                      htmlFor={`platform-${option.value}`}
                      className="font-normal"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Details */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Delivery Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Delivery Partner</Label>
              <RadioGroup
                defaultValue="citypak"
                onValueChange={(value) =>
                  form.setValue("deliveryPartner", value as TDeliveryPartner)
                }
                className="grid grid-cols-2 md:grid-cols-4 gap-4"
              >
                {deliveryPartnerOptions.map((option) => (
                  <div
                    key={option.value}
                    className="flex items-center space-x-2"
                  >
                    <RadioGroupItem
                      value={option.value}
                      id={`delivery-${option.value}`}
                    />
                    <Label
                      htmlFor={`delivery-${option.value}`}
                      className="font-normal"
                    >
                      {option.label}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="weight">Weight (Optional)</Label>
                <Input
                  id="weight"
                  type="number"
                  {...form.register("dispatchWeight", { valueAsNumber: true })}
                  placeholder="Package weight"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="trackingNumber">
                  Tracking/Reference Number (Optional)
                </Label>
                <Input
                  id="trackingNumber"
                  {...form.register("trackingNumber")}
                  placeholder="Tracking/Reference number"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Is Cash on Delivery?</Label>
              <RadioGroup
                defaultValue="true"
                onValueChange={(value) =>
                  form.setValue("isCOD", value === "true")
                }
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="true" id="cod-yes" />
                  <Label htmlFor="cod-yes" className="font-normal">
                    Yes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="false" id="cod-no" />
                  <Label htmlFor="cod-no" className="font-normal">
                    No
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        {/* Financial Details */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Financial Details</span>
              <button
                type="button"
                onClick={() => setShowCommas(!showCommas)}
                className="p-2 hover:bg-accent rounded-md transition-colors"
                title={showCommas ? "Remove commas" : "Show commas"}
              >
                <Hash
                  className={cn("h-5 w-5", !showCommas && "text-primary")}
                />
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="orderTotal">Order Total (LKR)</Label>
              <Input
                disabled
                id="orderTotal"
                type="text"
                value={formatNumber(form.watch("orderTotal"))}
                readOnly
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryCharge">
                Delivery Charge (LKR)
                <span className="text-destructive ml-1">*</span>
              </Label>
              <Input
                id="deliveryCharge"
                type="text"
                {...form.register("deliveryCharge", {
                  required: "Delivery charge is required",
                  onChange: (e) => {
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
                    e.target.value = value;
                  },
                  setValueAs: (value) => parseFloat(value) || 0,
                })}
                className={cn(
                  hasFieldError("deliveryCharge") && "border-destructive"
                )}
              />
              {hasFieldError("deliveryCharge") && (
                <p className="text-sm text-destructive">
                  {errors.deliveryCharge?.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="collectionAmount">
                Collect From Recipient (LKR)
              </Label>
              <Input
                disabled
                id="collectionAmount"
                type="text"
                value={formatNumber(form.watch("collectionAmount"))}
                readOnly
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profitTotal">
                Your Profit on this order (LKR)
              </Label>
              <Input
                disabled
                id="profitTotal"
                type="text"
                value={formatNumber(form.watch("profitTotal"))}
                readOnly
              />
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Additional Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                {...form.register("notes")}
                placeholder="Any additional notes or comments"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            size="lg"
            disabled={isCreating}
            className="min-w-32 shadow-primary"
          >
            {isCreating ? "Creating..." : "Create Order"}
          </Button>
        </div>
      </form>
    </div>
  );
}
