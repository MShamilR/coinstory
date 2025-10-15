import { NextFunction, Request, Response } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { eq } from "drizzle-orm";
import { BadRequestError } from "../../core/api-error";
import { SuccessMsgResponse } from "../../core/api-response";
import { ProtectedRequest } from "../../types/app-requests";

export const handleUpdateCODPaymentStatus = async (
  req: ProtectedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { orderId } = req.params;
    const { codPaymentStatus } = req.body;

    console.log("Received COD payment status update request:", {
      orderId,
      codPaymentStatus,
    });

    if (!orderId || !codPaymentStatus) {
      return new BadRequestError(
        "Order ID and COD payment status are required"
      );
    }

    // Validate the COD payment status value
    const validStatuses = ["PENDING", "PAID"];
    if (!validStatuses.includes(codPaymentStatus)) {
      return new BadRequestError(
        "Invalid COD payment status. Must be one of: " +
          validStatuses.join(", ")
      );
    }

    // Check if order exists
    const [currentOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, parseInt(orderId)));

    if (!currentOrder) {
      return new BadRequestError("Order not found");
    }

    // Check if order is actually a COD order
    // if (!currentOrder.isCOD) {
    //   return new BadRequestError(
    //     "Cannot update COD payment status for non-COD orders"
    //   );
    // }

    // Update COD payment status
    await db
      .update(orders)
      .set({ codPaymentStatus })
      .where(eq(orders.id, parseInt(orderId)));

    return new SuccessMsgResponse(
      "COD_PAYMENT_STATUS_UPDATED",
      "COD payment status updated successfully"
    ).send(res);
  } catch (error) {
    console.error("Error updating COD payment status:", error);
    next(error);
  }
};
