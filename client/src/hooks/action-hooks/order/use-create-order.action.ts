import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateOrder } from "@/hooks/api-hooks/order/use-create-order.api";
import type { TApiResponse } from "@/types/response";
import { useState } from "react";
// import { OrderSchema } from "@/hooks/api-hooks/order/zod-schema"; // import your zod schema for validation
import { type TCreateOrderPayload } from "@/hooks/api-hooks/order/use-create-order.api";
import { toast } from "sonner";

// ----------------
export type TCreateOrderForm = UseFormReturn<TCreateOrderPayload>;

// ----------------
type TParams = {
  onSuccess?: () => void;
};

export const useCreateOrderForm = ({ onSuccess }: TParams = {}) => {
  const [previewUrl, setPreviewUrl] = useState<string>("");

  // ----------------
  const form = useForm<TCreateOrderPayload>({
    // resolver: zodResolver(OrderSchema),
    defaultValues: {
      placedAt: "",
      createdAt: "",
      createdBy: "",

      status: "UNCONFIRMED",
      platform: "FACEBOOK",

      products: [],
      collectionAmount: undefined,
      deliveryCharge: undefined,
      orderTotal: undefined,
      profitTotal: undefined,

      billImageUrl: "",

      recipientName: "",
      recipientPhone: "",
      recipientAddress: "",
      recipientCity: "",
      recipientState: "",
      recipientZip: "",
      recipientCountry: "",
      shippingLabelDetails: "",

      customerProfileUrl: "",
      customerName: "",

      dispatchWeight: undefined,
      isCOD: false,

      deliveryPartner: "",
      trackingNumber: "",

      notes: "",
    },
  });

  // ----------------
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

  // ----------------
  const handleImagePreview = (file?: File) => {
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      form.setValue("billImageUrl", url);
    }
  };

  const handleRemoveImage = () => {
    setPreviewUrl("");
    form.setValue("billImageUrl", "");
  };

  const handleSubmit = form.handleSubmit((data) => {
    createOrderApi.mutate(data);
  });

  // ----------------
  // const toggleProduct = (
  //   productId: number,
  //   payload: Partial<TCreateOrderPayload["products"]>
  // ) => {
  //   const current = form.getValues("products") ?? [];
  //   const exists = current.find((p) => p.productId === productId);

  //   if (exists) {
  //     const updated = current.map((p) =>
  //       p.productId === productId ? { ...p, ...payload } : p
  //     );
  //     form.setValue("products", updated);
  //   } else {
  //     const updated = [
  //       ...current,
  //       { productId, quantity: 1, unitPriceAtPurchase: 0, ...payload },
  //     ];
  //     form.setValue("products", updated);
  //   }
  // };

  const removeProduct = (productId: number) => {
    const current = form.getValues("products") ?? [];
    const filtered = current.filter((p) => p.productId !== productId);
    form.setValue("products", filtered);
  };

  // ----------------
  return {
    form,
    handleSubmit,
    handleImagePreview,
    handleRemoveImage,
    // toggleProduct,
    removeProduct,
    isCreating: createOrderApi.isPending,
    previewUrl,
  };
};
