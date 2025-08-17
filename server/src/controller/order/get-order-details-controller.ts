import { Request, Response, NextFunction } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { SuccessResponse } from "../../core/api-response";
import { BadRequestError } from "../../core/api-error";
import { desc, eq, sql } from "drizzle-orm";
import createLogger from "../../utils/logger";
import { products } from "../../db/schema/products";
import { orderProducts } from "../../db/schema/order-products";

const logger = createLogger("get-order-details-controller");

export const handleGetOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    if (page < 1 || limit < 1) {
      throw new BadRequestError(
        "INVALID_PAGINATION",
        "Page and limit must be greater than 0"
      );
    }

    const offset = (page - 1) * limit;

    const [ordersList, countResult] = await Promise.all([
      db
        .select()
        .from(orders)
        .orderBy(desc(orders.placedAt))
        .limit(limit)
        .offset(offset),

      db.select({ count: sql<number>`count(*)` }).from(orders),
    ]);

    const totalCount = countResult[0]?.count ?? 0;

    new SuccessResponse("SUCCESS", "Orders fetched", {
      data: ordersList,
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
    }).send(res);
  } catch (error) {
    next(error);
  }
};

export const handleGetOrderById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const orderId = parseInt(req.params.id);

    if (isNaN(orderId)) {
      throw new BadRequestError("INVALID_ID", "Order ID must be a number");
    }

    const order = await db.query.orders.findFirst({
      where: eq(orders.id, orderId),
    });

    if (!order) {
      throw new BadRequestError(
        "ORDER_NOT_FOUND",
        "No order found with that ID"
      );
    }

    const items = await db
      .select({
        id: orderProducts.id,
        orderId: orderProducts.orderId,
        name: orderProducts.name,
        internalCode: orderProducts.internalCode,
        quantity: orderProducts.quantity,
        unitPriceAtPurchase: orderProducts.unitPriceAtPurchase,
        unitPriceAtSale: orderProducts.unitPriceAtSale,
        unitProfit: orderProducts.unitProfit,
        productName: products.name,
      })
      .from(orderProducts)
      .where(eq(orderProducts.orderId, orderId))
      .leftJoin(products, eq(orderProducts.internalCode, products.id));

    new SuccessResponse("SUCCESS", "Order fetched", {
      order,
      products: items,
    }).send(res);
  } catch (error) {
    next(error);
  }
};
