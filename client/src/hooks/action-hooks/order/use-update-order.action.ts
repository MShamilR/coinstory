import { useUpdateOrder, useUpdateOrderStatus, useUpdateCODPaymentStatus } from "@/hooks/api-hooks/order/use-update-order.api";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { TOrder } from "@/types/order";

export const useUpdateOrderAction = () => {
  const queryClient = useQueryClient();

  const updateOrderMutation = useUpdateOrder({
    mutationConfig: {
      onSuccess: (data) => {
        toast.success(data.message || "Order updated successfully");
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      },
      onError: (error: Error) => {
        const message = error.message || "Failed to update order";
        toast.error(message);
      },
    },
  });

  const updateOrderStatusMutation = useUpdateOrderStatus({
    mutationConfig: {
      onSuccess: (data) => {
        toast.success(data.message || "Order status updated successfully");
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      },
      onError: (error: Error) => {
        const message = error.message || "Failed to update order status";
        toast.error(message);
      },
    },
  });

  const updateCODPaymentStatusMutation = useUpdateCODPaymentStatus({
    mutationConfig: {
      onSuccess: (data) => {
        toast.success(data.message || "COD payment status updated successfully");
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      },
      onError: (error: Error) => {
        const message = error.message || "Failed to update COD payment status";
        toast.error(message);
      },
    },
  });

  const updateOrder = async (order: TOrder) => {
    if (!order.id) {
      throw new Error("Order ID is required");
    }

    const updateData = {
      status: order.status,
      platform: order.platform,
      products: order.products?.map((product) => ({
        id: product.id,
        name: product.name,
        internalCode: product.internalCode || "",
        quantity: product.quantity,
        unitPriceAtPurchase: product.unitPriceAtPurchase || 0,
        unitPriceAtSale: product.unitPriceAtSale || 0,
      })),
      collectionAmount: order.collectionAmount,
      deliveryCharge: order.deliveryCharge,
      orderTotal: order.orderTotal,
      profitTotal: order.profitTotal,
      customerProfileUrl: order.customerProfileUrl,
      shippingLabelDetails: order.shippingLabelDetails,
      dispatchWeight: order.dispatchWeight,
      isCOD: order.isCOD || false,
      deliveryPartner: order.deliveryPartner,
      trackingNumber: order.trackingNumber,
      notes: order.notes,
    };

    return updateOrderMutation.mutateAsync({
      orderId: order.id.toString(),
      orderData: updateData,
    });
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    return updateOrderStatusMutation.mutateAsync({
      orderId,
      status,
    });
  };

  const updateCODPaymentStatus = async (orderId: string, codPaymentStatus: string) => {
    return updateCODPaymentStatusMutation.mutateAsync({
      orderId,
      codPaymentStatus,
    });
  };

  return {
    updateOrder,
    updateOrderStatus,
    updateCODPaymentStatus,
    isUpdating: updateOrderMutation.isPending,
    isUpdatingStatus: updateOrderStatusMutation.isPending,
    isUpdatingCODPaymentStatus: updateCODPaymentStatusMutation.isPending,
    error: updateOrderMutation.error,
    statusError: updateOrderStatusMutation.error,
    codPaymentStatusError: updateCODPaymentStatusMutation.error,
  };
};
