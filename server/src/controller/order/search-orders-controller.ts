import { Request, Response, NextFunction } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { SuccessResponse } from "../../core/api-response";
import { BadRequestError } from "../../core/api-error";
import { and } from "drizzle-orm";
import createLogger from "../../utils/logger";
import { sql } from "drizzle-orm";

const logger = createLogger("search-orders-controller");

export const handleSearchOrders = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const query = req.query.query as string;
    const limit = parseInt(req.query.limit as string) || 20;

    if (!query || query.length < 2) {
      return new SuccessResponse("SUCCESS", "Orders search results", []).send(res);
    }

    if (limit > 50) {
      throw new BadRequestError(
        "INVALID_LIMIT",
        "Limit cannot exceed 50 for search"
      );
    }

    const searchTerm = `%${query}%`;
    const whereCondition = sql`(
      ${orders.orderNumber} ILIKE ${searchTerm} OR
      ${orders.customerName} ILIKE ${searchTerm} OR
      ${orders.customerPhone} ILIKE ${searchTerm} OR
      ${orders.trackingNumber} ILIKE ${searchTerm}
    )`;

    const searchResults = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        customerName: orders.customerName,
        orderTotal: orders.orderTotal,
        status: orders.status,
        platform: orders.platform,
      })
      .from(orders)
      .where(whereCondition)
      .limit(limit);

    new SuccessResponse("SUCCESS", "Orders search results", searchResults).send(res);
  } catch (error) {
    logger.error("Error searching orders:", error);
    next(error);
  }
};