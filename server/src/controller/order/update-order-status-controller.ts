import { NextFunction, Request, Response } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { eq, sql } from "drizzle-orm";
import {
  BadRequestError,
} from "../../core/api-error";
import { SuccessMsgResponse } from "../../core/api-response";
import { ProtectedRequest } from "../../types/app-requests";

export const handleUpdateOrderStatus = async (
  req: ProtectedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    
    console.log("Received request:", { orderId, status });
    
    if (!orderId || !status) {
      return new BadRequestError("Order ID and status are required");
    }

    // Get current order to check if it has an orderNumber
    const [currentOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, parseInt(orderId)));

    if (!currentOrder) {
      return new BadRequestError("Order not found");
    }

    // Prepare update data
    let updateData: any = { status };

    // Generate orderNumber and set confirmedAt when status changes to CONFIRMED
    if (status === "CONFIRMED") {
      // Generate orderNumber using sequence if it doesn't exist
      if (!currentOrder.orderNumber) {
        const result = await db.execute(
          sql`SELECT LPAD(nextval('order_number_seq')::text, 6, '0') as order_number`
        );
        updateData.orderNumber = result.rows[0].order_number;
      }

      // Set confirmedAt timestamp if it doesn't exist
      if (!currentOrder.confirmedAt) {
        updateData.confirmedAt = new Date();
      }
    }

    // Update order with status and potentially orderNumber
    await db
      .update(orders)
      .set(updateData)
      .where(eq(orders.id, parseInt(orderId)));

        return new SuccessMsgResponse(
      "ORDER_STATUS_UPDATED",
      "Order updated successfully",
    ).send(res);
  } catch (error) {
    console.error("Error updating order status:", error);
    next(error);
  }
};