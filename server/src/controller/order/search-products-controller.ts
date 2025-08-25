import { Request, Response, NextFunction } from "express";
import { db } from "../../db/setup";
import { orderProducts } from "../../db/schema/order-products";
import { sql } from "drizzle-orm";
import { SuccessResponse } from "../../core/api-response";
import createLogger from "../../utils/logger";

const logger = createLogger("search-products-controller");

export const handleSearchProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { query } = req.query;
    
    if (!query || typeof query !== 'string' || query.length < 2) {
      new SuccessResponse("SUCCESS", "Search results", []).send(res);
      return;
    }

    // Get distinct products that match the search query
    const products = await db
      .selectDistinct({
        name: orderProducts.name,
        internalCode: orderProducts.internalCode,
        unitPriceAtPurchase: orderProducts.unitPriceAtPurchase,
        unitPriceAtSale: orderProducts.unitPriceAtSale,
        unitProfit: orderProducts.unitProfit,
      })
      .from(orderProducts)
      .where(
        sql`LOWER(${orderProducts.name}) LIKE LOWER(${'%' + query + '%'}) 
            OR LOWER(${orderProducts.internalCode}) LIKE LOWER(${'%' + query + '%'})`
      )
      .limit(10)
      .orderBy(orderProducts.name);

    new SuccessResponse("SUCCESS", "Search results", products).send(res);
  } catch (error) {
    next(error);
  }
};