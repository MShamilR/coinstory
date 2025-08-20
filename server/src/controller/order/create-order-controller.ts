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
      placedAt,
      status,
      platform,
      billImageUrl,
      customerName,
      customerPhone,
      customerAddress,
      customerCity,
      customerState,
      customerZip,
      customerCountry,
      customerProfileUrl,
      shippingLabelDetails,
      dispatchWeight,
      isCOD,
      deliveryPartner,
      trackingNumber,
      collectionAmount,
      deliveryCharge,
      orderTotal,
      profitTotal,
      notes,
      products,
    } = <IOrderCreateRequest>req.body;

    // Auto-generate order number if not provided
    const finalOrderNumber = orderNumber || `ORD-${Date.now()}`;

    // Validate minimum required fields
    if (!status || !platform || isCOD === undefined) {
      throw new BadRequestError(
        "MISSING_FIELDS",
        "Missing required order fields: status, platform, isCOD"
      );
    }

    // Validate required delivery details
    if (!shippingLabelDetails) {
      throw new BadRequestError(
        "MISSING_FIELDS",
        "Customer details are required for shipping"
      );
    }

    // Validate required delivery charge
    if (deliveryCharge === undefined || deliveryCharge === null) {
      throw new BadRequestError(
        "MISSING_FIELDS",
        "Delivery charge is required"
      );
    }

    // Validate products
    if (!products || products.length === 0) {
      throw new BadRequestError(
        "MISSING_FIELDS",
        "At least one product is required"
      );
    }

    // Validate each product
    for (const product of products) {
      if (!product.name || !product.internalCode || product.quantity < 1) {
        throw new BadRequestError(
          "INVALID_PRODUCT",
          "Each product must have a name, internal code, and quantity of at least 1"
        );
      }
    }

    // Insert order
    const [newOrder] = await db
      .insert(orders)
      .values({
        orderNumber: finalOrderNumber,
        placedAt: placedAt ? new Date(placedAt) : new Date(),
        status,
        platform,
        billImageUrl: billImageUrl || null,
        customerName: customerName || null,
        customerPhone: customerPhone || null,
        customerAddress: customerAddress || null,
        customerCity: customerCity || null,
        customerState: customerState || null,
        customerZip: customerZip || null,
        customerCountry: customerCountry || null,
        customerProfileUrl: customerProfileUrl || null,
        shippingLabelDetails: shippingLabelDetails || null,
        dispatchWeight: dispatchWeight ? dispatchWeight.toString() : null,
        isCOD,
        deliveryPartner: deliveryPartner || null,
        trackingNumber: trackingNumber || null,
        collectionAmount: collectionAmount ? collectionAmount.toString() : null,
        deliveryCharge: deliveryCharge ? deliveryCharge.toString() : null,
        orderTotal: orderTotal ? orderTotal.toString() : null,
        profitTotal: profitTotal ? profitTotal.toString() : null,
        notes: notes || null,
        createdBy: "system",
      })
      .returning();

    // Insert order products if any
    if (products && products.length > 0) {
      await db.insert(orderProducts).values(
        products.map((product) => ({
          orderId: newOrder.id,
          name: product.name,
          internalCode: product.internalCode || product.id?.toString(),
          quantity: product.quantity,
          unitPriceAtPurchase: product.unitPriceAtPurchase.toString(),
          unitPriceAtSale: product.unitPriceAtSale.toString(),
          unitProfit: product.unitProfit.toString(),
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
