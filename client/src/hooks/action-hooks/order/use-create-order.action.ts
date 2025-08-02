import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateOrder } from "@/hooks/api-hooks/order/use-create-order.api";
import { TApiResponse } from "@/shared/types/response";
import { ShowMessages } from "@/shared/utils/show-messages";
import { useState } from "react";
import { OrderSchema } from "@/hooks/api-hooks/order/zod-schema"; // import your zod schema for validation
import { type TCreateOrderPayload } from "@/hooks/api-hooks/order/use-create-order.api";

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
    resolver: zodResolver(OrderSchema),
    defaultValues: {
      orderNumber: "",
      status: "",
      platform: "",
      customerDetails: "",
      isCOD: false,
      billImageUrl: "",
      orderDate: undefined,
      customerUrl: "",
      customerLinkName: "",
      weight: undefined,
      deliveryPartner: "",
      trackingNumber: "",
      collectionAmount: undefined,
      deliveryCharge: undefined,
      productTotal: undefined,
      profit: undefined,
      codPaid: false,
      notes: "",
      createdByUserId: ,
      products: [],
    },
  });

  // ----------------
  const createOrderApi = useCreateOrder({
    mutationConfig: {
      onSuccess: (data: unknown) => {
        const typedData = data as TApiResponse;
        ShowMessages({ messages: typedData.messages, type: "success" });
        form.reset();
        onSuccess?.();
      },
      onError: (error: unknown) => {
        const typedError = error as TApiResponse;
        ShowMessages({ messages: typedError.messages, type: "error" });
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
  const toggleProduct = (
    productId: string,
    payload: Partial<TCreateOrderPayload["products"][0]>
  ) => {
    const current = form.getValues("products") ?? [];
    const exists = current.find((p) => p.productId === productId);

    if (exists) {
      const updated = current.map((p) =>
        p.productId === productId ? { ...p, ...payload } : p
      );
      form.setValue("products", updated);
    } else {
      const updated = [
        ...current,
        { productId, quantity: 1, unitPriceAtPurchase: 0, ...payload },
      ];
      form.setValue("products", updated);
    }
  };

  const removeProduct = (productId: string) => {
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
    toggleProduct,
    removeProduct,
    isCreating: createOrderApi.isPending,
    previewUrl,
  };
};
