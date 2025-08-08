import { useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { useCreateOrder } from "@/hooks/api-hooks/order/use-create-order.api";
import type { TApiResponse } from "@/types/response";
import { type TCreateOrderPayload } from "@/hooks/api-hooks/order/use-create-order.api";
import { toast } from "sonner";

export type TCreateOrderForm = UseFormReturn<TCreateOrderPayload>;

type TParams = {
  onSuccess?: () => void;
};

export const useCreateOrderForm = ({ onSuccess }: TParams = {}) => {
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const form = useForm<TCreateOrderPayload>({
    defaultValues: {
      placedAt: "", // Checked
      createdAt: new Date().toISOString(), // Generated
      createdBy: "", // Generated
      status: "UNCONFIRMED", // Checked
      platform: "FACEBOOK_MARKETPLACE", // Checked
      products: [
        {
          id: 1,
          quantity: 1,
          unitPriceAtPurchase: 0,
          unitPriceAtSale: 0,
          name: "",
        },
      ], // Checked
      collectionAmount: undefined, // Calculated
      deliveryCharge: undefined, // Checked
      orderTotal: undefined, // Calculated
      profitTotal: undefined, // Calculated
      billImageUrl: "", // Checked
      recipientName: "", 
      recipientPhone: "",
      recipientAddress: "",
      recipientCity: "",
      recipientState: "",
      recipientZip: "",
      recipientCountry: "",
      shippingLabelDetails: "", // Checked
      customerProfileUrl: "", // Checked
      customerName: "", // Checked
      dispatchWeight: undefined,
      isCOD: false, // Checked
      deliveryPartner: "CITYPAK", // Checked
      trackingNumber: "", // Checked
      notes: "", // Checked
    },
  });

  const createOrderApi = useCreateOrder({
    mutationConfig: {
      onSuccess: (data: unknown) => {
        const typedData = data as TApiResponse;
        toast.success(typedData.messages?.[0] || "Order created successfully");
        form.reset();
        onSuccess?.();
      },
      onError: (error: unknown) => {
        const typedError = error as TApiResponse;
        toast.error(typedError.messages?.[0] || "Something went wrong");
      },
    },
  });

  // Complex operations that warrant being in the hook
  const addProduct = () => {
    const currentProducts = form.getValues("products") || [];
    form.setValue("products", [
      ...currentProducts,
      {
        id: 1,
        quantity: 1,
        unitPriceAtPurchase: 0,
        unitPriceAtSale: 0,
        unitProfit: 0,
        name: "",
      },
    ]);
  };

  const removeProduct = (index: number) => {
    const currentProducts = form.getValues("products") || [];
    if (currentProducts.length > 1) {
      form.setValue(
        "products",
        currentProducts.filter((_, i) => i !== index)
      );
    }
  };

  // Complex image handling with side effects
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size, type, etc.
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        toast.error("File size must be less than 5MB");
        return;
      }

      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      form.setValue("billImageUrl", url);
    }
  };

  const handleSubmit = form.handleSubmit((data) => {
    createOrderApi.mutate(data);
  });

  // Computed values for convenience
  const products = form.watch("products") || [];
  const orderDate = form.watch("createdAt");
  const {
    formState: { errors },
  } = form;

  return {
    form,
    errors,
    isCreating: createOrderApi.isPending,
    products,
    orderDate,
    previewUrl,
    handleSubmit,
    // Only complex operations
    addProduct,
    removeProduct,
    handleImageUpload,
  };
};
