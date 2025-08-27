import { useUpdateOrderApi } from "@/hooks/api-hooks/order/use-update-order.api";
import type { TOrder } from "@/types/order";

export const useUpdateOrderAction = () => {
  const updateOrderMutation = useUpdateOrderApi();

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

  return {
    updateOrder,
    isUpdating: updateOrderMutation.isPending,
    error: updateOrderMutation.error,
  };
};
