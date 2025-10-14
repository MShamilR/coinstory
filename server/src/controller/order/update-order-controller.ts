import { Request, Response } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { orderProducts } from "../../db/schema/order-products";
import { eq, and } from "drizzle-orm";
import {
  ApiError,
  BadRequestError,
  AuthFailureError,
  NotFoundError,
  InternalError,
} from "../../core/api-error";
import { SuccessResponse } from "../../core/api-response";
import { UpdateOrderRequest } from "./dto/request";
import { ProtectedRequest } from "../../types/app-requests";

export const handleUpdateOrder = async (
  req: ProtectedRequest,
  res: Response
) => {
  try {
    const { orderId } = req.params;
    console.log("orderId", orderId);
    const updateData: UpdateOrderRequest = req.body;
    const userId = req.user?.id;
    
    console.log("userId from token:", userId, "type:", typeof userId);

    if (!userId) {
      throw new AuthFailureError("User not authenticated");
    }

    if (!orderId) {
      throw new BadRequestError("Order ID is required");
    }

    // Check if order exists - ADMIN can access any order, others only their own
    const userRole = req.user?.role;
    const isAdmin = userRole === "ADMIN";
    
    const existingOrder = await db
      .select()
      .from(orders)
      .where(
        isAdmin 
          ? eq(orders.id, parseInt(orderId))
          : and(eq(orders.id, parseInt(orderId)), eq(orders.createdBy, userId.toString()))
      )
      .limit(1);

    if (existingOrder.length === 0) {
      throw new NotFoundError("Order not found or not accessible");
    }

    // Check if status is changing to CONFIRMED and confirmedAt is not already set
    const shouldSetConfirmedAt =
      updateData.status === "CONFIRMED" &&
      existingOrder[0].status !== "CONFIRMED" &&
      !existingOrder[0].confirmedAt;

    // Update order details
    await db
      .update(orders)
      .set({
        status: updateData.status,
        platform: updateData.platform,
        customerProfileUrl: updateData.customerProfileUrl,
        shippingLabelDetails: updateData.shippingLabelDetails,
        deliveryPartner: updateData.deliveryPartner,
        dispatchWeight: updateData.dispatchWeight?.toString(),
        trackingNumber: updateData.trackingNumber,
        isCOD: updateData.isCOD,
        deliveryCharge: updateData.deliveryCharge?.toString(),
        orderTotal: updateData.orderTotal?.toString(),
        collectionAmount: updateData.collectionAmount?.toString(),
        profitTotal: updateData.profitTotal?.toString(),
        notes: updateData.notes,
        // Set confirmedAt when status changes to CONFIRMED for the first time
        ...(shouldSetConfirmedAt && { confirmedAt: new Date() }),
      })
      .where(eq(orders.id, parseInt(orderId)));

    // Delete existing products
    await db
      .delete(orderProducts)
      .where(eq(orderProducts.orderId, parseInt(orderId)));

    // Insert updated products
    if (updateData.products && updateData.products.length > 0) {
      await db.insert(orderProducts).values(
        updateData.products.map((product) => ({
          orderId: parseInt(orderId),
          name: product.name,
          internalCode: product.internalCode,
          quantity: product.quantity,
          unitPriceAtSale: product.unitPriceAtSale.toString(),
          unitPriceAtPurchase: product.unitPriceAtPurchase.toString(),
          unitProfit: (product.unitPriceAtSale - product.unitPriceAtPurchase).toString(),
        }))
      );
    }

    // Fetch updated order with products
    const updatedOrder = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        status: orders.status,
        platform: orders.platform,
        customerProfileUrl: orders.customerProfileUrl,
        shippingLabelDetails: orders.shippingLabelDetails,
        deliveryPartner: orders.deliveryPartner,
        dispatchWeight: orders.dispatchWeight,
        trackingNumber: orders.trackingNumber,
        isCOD: orders.isCOD,
        deliveryCharge: orders.deliveryCharge,
        orderTotal: orders.orderTotal,
        collectionAmount: orders.collectionAmount,
        profitTotal: orders.profitTotal,
        notes: orders.notes,
        confirmedAt: orders.confirmedAt,
      })
      .from(orders)
      .where(eq(orders.id, parseInt(orderId)))
      .limit(1);

    const updatedProducts = await db
      .select({
        id: orderProducts.id,
        name: orderProducts.name,
        internalCode: orderProducts.internalCode,
        quantity: orderProducts.quantity,
        unitPriceAtSale: orderProducts.unitPriceAtSale,
        unitPriceAtPurchase: orderProducts.unitPriceAtPurchase,
      })
      .from(orderProducts)
      .where(eq(orderProducts.orderId, parseInt(orderId)));

    const orderWithProducts = {
      ...updatedOrder[0],
      products: updatedProducts,
    };

    return new SuccessResponse(
      "ORDER_UPDATED",
      "Order updated successfully",
      orderWithProducts
    ).send(res);
  } catch (error) {
    console.error("Error updating order:", error);
    return ApiError.handle(new InternalError("INTERNAL_ERROR", "Failed to update order"), res);
  }
};
