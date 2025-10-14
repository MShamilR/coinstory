import { Request, Response, NextFunction } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { SuccessResponse } from "../../core/api-response";
import { BadRequestError } from "../../core/api-error";
import { desc, eq, and, asc } from "drizzle-orm";
import createLogger from "../../utils/logger";
import { products } from "../../db/schema/products";
import { orderProducts } from "../../db/schema/order-products";
import { sql } from "drizzle-orm";

const logger = createLogger("get-order-details-controller");

export const handleGetOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const platform = req.query.platform as string;
    const status = req.query.status as string;
    const deliveryPartner = req.query.deliveryPartner as string;
    const search = req.query.search as string;
    const sortBy = (req.query.sortBy as string) || "date"; // "date" or "orderNumber"

    if (page < 1 || limit < 1) {
      throw new BadRequestError(
        "INVALID_PAGINATION",
        "Page and limit must be greater than 0"
      );
    }

    const offset = (page - 1) * limit;

    // Build where conditions
    const whereConditions = [];

    if (platform) {
      whereConditions.push(eq(orders.platform, platform));
    }

    if (status) {
      whereConditions.push(eq(orders.status, status));
    }

    if (deliveryPartner) {
      whereConditions.push(eq(orders.deliveryPartner, deliveryPartner));
    }

    if (search) {
      const searchTerm = `%${search}%`;
      whereConditions.push(
        sql`(
          ${orders.orderNumber} ILIKE ${searchTerm} OR
          ${orders.customerName} ILIKE ${searchTerm} OR
          ${orders.customerPhone} ILIKE ${searchTerm} OR
          ${orders.trackingNumber} ILIKE ${searchTerm}
        )`
      );
    }

    const whereClause =
      whereConditions.length > 0 ? and(...whereConditions) : undefined;

    // Determine sort order based on sortBy parameter
    let orderByClause;
    if (sortBy === "orderNumber") {
      // For order number sorting: nulls first (descending nulls), then orderNumber descending
      orderByClause = sql`CASE WHEN ${orders.orderNumber} IS NULL THEN 0 ELSE 1 END, ${orders.orderNumber} DESC`;
    } else {
      // Default: sort by date descending
      orderByClause = desc(orders.confirmedAt);
    }

    const [ordersList, countResult] = await Promise.all([
      db
        .select()
        .from(orders)
        .where(whereClause)
        .orderBy(orderByClause)
        .limit(limit)
        .offset(offset),

      db
        .select({ count: sql<number>`count(*)` })
        .from(orders)
        .where(whereClause),
    ]);

    // Fetch associated products for each order
    const ordersWithProducts = await Promise.all(
      ordersList.map(async (order) => {
        const products = await db
          .select({
            id: orderProducts.id,
            orderId: orderProducts.orderId,
            name: orderProducts.name,
            internalCode: orderProducts.internalCode,
            quantity: orderProducts.quantity,
            unitPriceAtPurchase: orderProducts.unitPriceAtPurchase,
            unitPriceAtSale: orderProducts.unitPriceAtSale,
            unitProfit: orderProducts.unitProfit,
          })
          .from(orderProducts)
          .where(eq(orderProducts.orderId, order.id));

        return {
          ...order,
          products,
        };
      })
    );

    const totalCount = countResult[0]?.count ?? 0;

    new SuccessResponse("SUCCESS", "Orders fetched", {
      data: ordersWithProducts,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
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
