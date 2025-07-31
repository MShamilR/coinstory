import { Request, Response, NextFunction } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { orderProducts } from "../../db/schema/order-products";
import { BadRequestError } from "../../core/api-error";
import { SuccessResponse } from "../../core/api-response";
import createLogger from "../../utils/logger";
import { IOrderCreateRequest } from "./dto/request";    

const logger = createLogger("create-order-controller");

export const handleCreateOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const {
      orderNumber,
      orderDate,
      status,
      platform,
      billImageUrl,
      customerDetails,
      customerUrl,
      customerLinkName,
      weight,
      isCOD,
      deliveryPartner,
      trackingNumber,
      collectionAmount,
      deliveryCharge,
      productTotal,
      profit,
      codPaid,
      notes,
      createdByUserId,
      products: orderProductItems,
    } = <IOrderCreateRequest>req.body;

    // Validate minimum required fields
    if (
      !orderNumber ||
      !status ||
      !platform ||
      !customerDetails ||
      isCOD === undefined
    ) {
      throw new BadRequestError(
        "MISSING_FIELDS",
        "Missing required order fields"
      );
    }

    // Insert order
    const [newOrder] = await db
      .insert(orders)
      .values({
        orderNumber,
        orderDate: orderDate ? new Date(orderDate) : undefined,
        status,
        platform,
        billImageUrl,
        customerDetails,
        customerUrl,
        customerLinkName,
        weight,
        isCOD,
        deliveryPartner,
        trackingNumber,
        collectionAmount,
        deliveryCharge,
        productTotal,
        profit,
        codPaid,
        notes,
        createdByUserId,
      })
      .returning();

    // Insert order products if any
    if (orderProductItems && orderProductItems.length > 0) {
      await db.insert(orderProducts).values(
        orderProductItems.map((product) => ({
          orderId: newOrder.id,
          productId: product.productId,
          quantity: product.quantity,
          unitPriceAtPurchase: product.unitPriceAtPurchase,
          note: product.note,
        }))
      );
    }

    new SuccessResponse("SUCCESS", "Order created successfully", {
      orderId: newOrder.id,
    }).send(res);
  } catch (error) {
    next(error);
  }
};
