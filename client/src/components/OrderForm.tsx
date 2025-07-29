import { useState } from "react";
import { useForm } from "react-hook-form";
import { CalendarIcon, Upload } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface OrderFormData {
  orderStatus: string;
  orderNumber: string;
  products: string;
  platform: string;
  profit: string;
  orderDate: Date;
  customerDetails: string;
  customerUrl: string;
  linkName: string;
  weight: string;
  isCod: string;
  deliveryPartner: string;
  trackingNumber: string;
  collectionAmount: string;
  deliveryCharge: string;
  productTotal: string;
  codPaid: string;
  notes: string;
}

const statusOptions = [
  { value: "unconfirmed", label: "Unconfirmed" },
  { value: "confirmed", label: "Confirmed" },
  { value: "ready-to-ship", label: "Ready to Ship" },
  { value: "shipped", label: "Shipped" },
  { value: "fake-order", label: "Fake Order" },
  { value: "other", label: "Other" },
];

const platformOptions = [
  { value: "fb-marketplace", label: "FB Marketplace" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "seo", label: "SEO" },
  { value: "referral", label: "Referral" },
];

const deliveryPartnerOptions = [
  { value: "citypak", label: "Citypak" },
  { value: "pickme", label: "Pickme" },
  { value: "pickup", label: "Pickup" },
  { value: "other", label: "Other" },
];

export function OrderForm() {
  const [billImage, setBillImage] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OrderFormData>({
    defaultValues: {
      orderDate: new Date(),
      orderStatus: "unconfirmed",
      platform: "fb-marketplace",
      isCod: "no",
      deliveryPartner: "citypak",
      codPaid: "no",
    },
  });

  const orderDate = watch("orderDate");

  const onSubmit = async (data: OrderFormData) => {
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("Order submitted:", { ...data, billImage });

      toast.success(
        `Order ${data.orderNumber || "New Order"} has been created.`
      );
    } catch (error) {
      toast.error("Failed to create order. Please try again.");
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setBillImage(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Create New Order</h1>
        <p className="text-muted-foreground mt-2">
          Fill in the order details below
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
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
              defaultValue="unconfirmed"
              onValueChange={(value) => setValue("orderStatus", value)}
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

        {/* Basic Order Info */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Order Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            {/* <div className="space-y-2">
              <Label htmlFor="orderNumber">Order Number</Label>
              <Input
                id="orderNumber"
                {...register("orderNumber")}
                placeholder="Enter order number"
              />
            </div> */}

            <div className="space-y-2">
              <Label htmlFor="products">
                Products Ordered
                <span className="text-destructive ml-1">*</span>
              </Label>
              <Input
                id="products"
                {...register("products", { required: "Products are required" })}
                placeholder="Enter products"
              />
              {errors.products && (
                <p className="text-sm text-destructive">
                  {errors.products.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="profit">Profit (LKR)</Label>
              <Input
                id="profit"
                type="number"
                {...register("profit")}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label>Order Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !orderDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {orderDate ? format(orderDate, "PPP") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={orderDate}
                    onSelect={(date) => date && setValue("orderDate", date)}
                    initialFocus
                    className="p-3 pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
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
                defaultValue="fb-marketplace"
                onValueChange={(value) => setValue("platform", value)}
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

            <div className="space-y-2">
              <Label htmlFor="bill-upload">Upload Bill</Label>
              <div className="flex items-center gap-4">
                <label
                  htmlFor="bill-upload"
                  className="flex items-center gap-2 px-4 py-2 border border-input rounded-md cursor-pointer hover:bg-accent transition-colors"
                >
                  <Upload className="h-4 w-4" />
                  {billImage ? "Change photo" : "Tap to add photo"}
                </label>
                <input
                  id="bill-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                {billImage && (
                  <span className="text-sm text-muted-foreground">
                    {billImage.name}
                  </span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Details */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Delivery Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="customerDetails">
                Customer Name, Address, Phone Number
                <span className="text-destructive ml-1">*</span>
              </Label>
              <Textarea
                id="customerDetails"
                {...register("customerDetails", {
                  required: "Customer details are required",
                })}
                placeholder="Enter customer name, full address, and phone number"
                rows={4}
              />
              {errors.customerDetails && (
                <p className="text-sm text-destructive">
                  {errors.customerDetails.message}
                </p>
              )}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="customerUrl">Customer URL</Label>
                <Input
                  id="customerUrl"
                  {...register("customerUrl")}
                  placeholder="Customer profile URL"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="linkName">Link Name</Label>
                <Input
                  id="linkName"
                  {...register("linkName")}
                  placeholder="Link name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">Weight</Label>
                <Input
                  id="weight"
                  {...register("weight")}
                  placeholder="Package weight"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>Is Cash on Delivery?</Label>
              <RadioGroup
                defaultValue="no"
                onValueChange={(value) => setValue("isCod", value)}
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="cod-yes" />
                  <Label htmlFor="cod-yes" className="font-normal">
                    Yes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="cod-no" />
                  <Label htmlFor="cod-no" className="font-normal">
                    No
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label>Delivery Partner</Label>
              <RadioGroup
                defaultValue="citypak"
                onValueChange={(value) => setValue("deliveryPartner", value)}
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
          </CardContent>
        </Card>

        {/* Financial Details */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Financial Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="trackingNumber">Tracking Number</Label>
              <Input
                id="trackingNumber"
                {...register("trackingNumber")}
                placeholder="Tracking number"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="collectionAmount">Collection Amount (LKR)</Label>
              <Input
                id="collectionAmount"
                type="number"
                {...register("collectionAmount")}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryCharge">Delivery Charge (LKR)</Label>
              <Input
                id="deliveryCharge"
                type="number"
                {...register("deliveryCharge")}
                placeholder="0.00"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="productTotal">Product Total (LKR)</Label>
              <Input
                id="productTotal"
                type="number"
                {...register("productTotal")}
                placeholder="0.00"
              />
            </div>

            <div className="md:col-span-2 space-y-3">
              <Label>COD Paid</Label>
              <RadioGroup
                defaultValue="no"
                onValueChange={(value) => setValue("codPaid", value)}
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yes" id="cod-paid-yes" />
                  <Label htmlFor="cod-paid-yes" className="font-normal">
                    Yes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="no" id="cod-paid-no" />
                  <Label htmlFor="cod-paid-no" className="font-normal">
                    No
                  </Label>
                </div>
              </RadioGroup>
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
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                {...register("notes")}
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
            disabled={isSubmitting}
            className="min-w-32 shadow-primary"
          >
            {isSubmitting ? "Creating..." : "Create Order"}
          </Button>
        </div>
      </form>
    </div>
  );
}
