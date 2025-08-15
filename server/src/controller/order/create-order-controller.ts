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
        placedAt: orderDate ? new Date(orderDate) : new Date(),
        status,
        platform,
        billImageUrl,
        customerAddress: customerDetails,
        customerProfileUrl: customerUrl,
        dispatchWeight: weight,
        isCOD,
        deliveryPartner,
        trackingNumber,
        collectionAmount: collectionAmount ? collectionAmount : undefined,
        deliveryCharge: deliveryCharge ? deliveryCharge : undefined,
        orderTotal: productTotal ? productTotal : undefined,
        profitTotal: profit ? profit : undefined,
        notes,
        createdBy: createdByUserId?.toString() || "unknown",
      })
      .returning();

    // Insert order products if any
    if (orderProductItems && orderProductItems.length > 0) {
      await db.insert(orderProducts).values(
        orderProductItems.map((product) => ({
          orderId: newOrder.id,
          name: `Product ${product.productId}`, // Placeholder name since it's not in the request
          internalCode: product.productId.toString(),
          quantity: parseInt(product.quantity),
          unitPriceAtPurchase: product.unitPriceAtPurchase,
          unitPriceAtSale: product.unitPriceAtPurchase, // Using purchase price as sale price placeholder
          unitProfit: "0", // Placeholder profit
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
