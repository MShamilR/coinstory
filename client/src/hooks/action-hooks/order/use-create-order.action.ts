import { useEffect, useState } from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { useCreateOrder } from "@/hooks/api-hooks/order/use-create-order.api";
import type { TApiResponse } from "@/types/response";
import { type TCreateOrderPayload } from "@/hooks/api-hooks/order/use-create-order.api";
import { useWatch } from "react-hook-form";
import { toast } from "sonner";

export type TCreateOrderForm = UseFormReturn<TCreateOrderPayload>;

type TParams = {
  onSuccess?: () => void;
};

export const useCreateOrderForm = ({ onSuccess }: TParams = {}) => {
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState<boolean>(false);

  const form = useForm<TCreateOrderPayload>({
    mode: "onSubmit",
    resolver: undefined, // We'll use field-level validation
    defaultValues: {
      placedAt: "", // Checked
      status: "UNCONFIRMED", // Checked
      platform: "FACEBOOK_MARKETPLACE", // Checked
      products: [
        {
          id: 1,
          quantity: 1,
          unitPriceAtPurchase: 0,
          unitPriceAtSale: 0,
          unitProfit: 0,
          name: "",
        },
      ], // Checked
      collectionAmount: 0, // Calculated
      deliveryCharge: 0, // Checked
      orderTotal: 0, // Calculated
      profitTotal: 0, // Calculated
      billImageUrl: "", // Checked
      customerName: "",
      customerProfileUrl: "", // Checked
      customerPhone: "",
      customerAddress: "",
      customerCity: "",
      customerState: "",
      customerZip: "",
      customerCountry: "",
      shippingLabelDetails: "", // Checked
      dispatchWeight: undefined,
      isCOD: false, // Checked
      deliveryPartner: "CITYPAK", // Checked
      trackingNumber: "", // Checked
      notes: "", // Checked
    },
  });

  // Only watch the fields that should trigger recalculations
  const productsForCalculation = useWatch({
    control: form.control,
    name: "products",
    // Transform to only the fields we care about for calculations
  });

  const deliveryChargeWatch = useWatch({
    control: form.control,
    name: "deliveryCharge",
  });

  useEffect(() => {
    // Don't update products array, just update the calculated fields
    const products = form.getValues("products") || [];

    // Calculate and update only the result fields, not the products array
    const orderTotal = products.reduce(
      (acc, product) => acc + product.unitPriceAtSale * product.quantity,
      0
    );

    const profitTotal = products.reduce(
      (acc, product) =>
        acc +
        (product.unitPriceAtSale - product.unitPriceAtPurchase) *
          product.quantity,
      0
    );

    const collectionAmount = orderTotal + (deliveryChargeWatch || 0);

    // Update only the calculated fields, not the products
    form.setValue("orderTotal", orderTotal, { shouldValidate: false });
    form.setValue("profitTotal", profitTotal, { shouldValidate: false });
    form.setValue("collectionAmount", collectionAmount, {
      shouldValidate: false,
    });
  }, [productsForCalculation, deliveryChargeWatch, form]);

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

  // const calculateUnitProfit = () => {
  //   const products = form.getValues("products") || [];
  //   const total = products.reduce(
  //     (acc, product) =>
  //       acc + product.unitPriceAtSale - product.unitPriceAtPurchase,
  //     0
  //   );
  //   form.setValue(
  //     "products",
  //     products.map((product) => ({ ...product, unitProfit: total }))
  //   );
  // };

  const calculateOrderTotal = () => {
    const products = form.getValues("products") || [];
    const total = products.reduce(
      (acc, product) => acc + product.unitPriceAtSale * product.quantity,
      0
    );
    form.setValue("orderTotal", total);
  };

  const calculateProfitTotal = () => {
    const products = form.getValues("products") || [];
    const total = products.reduce(
      (acc, product) => acc + product.unitProfit * product.quantity,
      0
    );
    form.setValue("profitTotal", total);
  };

  const calculateCollectionAmount = () => {
    const orderTotal = form.getValues("orderTotal") || 0;
    const deliveryCharge = form.getValues("deliveryCharge") || 0;
    const collectionAmount = orderTotal + deliveryCharge;
    form.setValue("collectionAmount", collectionAmount);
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

  const handleSubmit = form.handleSubmit(
    (data) => {
      createOrderApi.mutate(data);
    },
    (errors) => {
      setHasAttemptedSubmit(true);
      console.log("Form validation errors:", errors);
    }
  );

  // Computed values for convenience
  const products = form.watch("products") || [];
  const orderDate = form.watch("placedAt");
  const {
    formState: { errors },
  } = form;

  return {
    form,
    errors,
    hasAttemptedSubmit,
    isCreating: createOrderApi.isPending,
    products,
    orderDate,
    previewUrl,
    handleSubmit,
    // Only complex operations
    addProduct,
    removeProduct,
    handleImageUpload,
    calculateOrderTotal,
    calculateProfitTotal,
    calculateCollectionAmount,
  };
};
