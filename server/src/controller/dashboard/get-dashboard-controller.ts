import { Request, Response, NextFunction } from "express";
import { db } from "../../db/setup";
import { orders } from "../../db/schema/orders";
import { desc, eq, sql, and, between } from "drizzle-orm";
import { SuccessResponse } from "../../core/api-response";
import createLogger from "../../utils/logger";

const logger = createLogger("dashboard-controller");

export const handleGetDashboard = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const today = new Date();
    const startOfWeek = new Date();
    startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
    startOfWeek.setHours(0, 0, 0, 0);

    const statuses = ["Unconfirmed", "Confirmed", "Shipped"];

    const [
      totalOrders,
      statusCounts,
      dailyProfit,
      weeklyProfit,
      deliveryBreakdown,
      platformBreakdown,
      dailyPerformance,
      recentOrders,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(orders),

      Promise.all(
        statuses.map((status) =>
          db
            .select({ count: sql<number>`count(*)` })
            .from(orders)
            .where(eq(orders.status, status))
        )
      ),

      db
        .select({
          profit: sql<number>`coalesce(sum(${orders.profit}), 0)`,
        })
        .from(orders)
        .where(sql`date(${orders.orderDate}) = current_date`),

      db
        .select({
          profit: sql<number>`coalesce(sum(${orders.profit}), 0)`,
        })
        .from(orders)
        .where(
          between(
            orders.orderDate,
            sql`${startOfWeek.toISOString()}::timestamp`,
            sql`${today.toISOString()}::timestamp`
          )
        ),

      db
        .select({
          deliveryPartner: orders.deliveryPartner,
          orderCount: sql<number>`count(*)`,
          totalRevenue: sql<number>`coalesce(sum(${orders.collectionAmount}), 0)`,
        })
        .from(orders)
        .where(
          between(
            orders.orderDate,
            sql`${startOfWeek.toISOString()}::timestamp`,
            sql`${today.toISOString()}::timestamp`
          )
        )
        .groupBy(orders.deliveryPartner),

      db
        .select({
          platform: orders.platform,
          orderCount: sql<number>`count(*)`,
          totalRevenue: sql<number>`coalesce(sum(${orders.collectionAmount}), 0)`,
        })
        .from(orders)
        .where(
          between(
            orders.orderDate,
            sql`${startOfWeek.toISOString()}::timestamp`,
            sql`${today.toISOString()}::timestamp`
          )
        )
        .groupBy(orders.platform),

      db
        .select({
          date: sql<string>`to_char(${orders.orderDate}, 'YYYY-MM-DD')`,
          orderCount: sql<number>`count(*)`,
          totalRevenue: sql<number>`coalesce(sum(${orders.collectionAmount}), 0)`,
        })
        .from(orders)
        .where(
          between(
            orders.orderDate,
            sql`${startOfWeek.toISOString()}::timestamp`,
            sql`${today.toISOString()}::timestamp`
          )
        )
        .groupBy(sql`date(${orders.orderDate})`)
        .orderBy(sql`date(${orders.orderDate})`),

      db
        .select({
          id: orders.id,
          orderNumber: orders.orderNumber,
          customerDetails: orders.customerDetails,
          platform: orders.platform,
          collectionAmount: orders.collectionAmount,
          status: orders.status,
          orderDate: orders.orderDate,
        })
        .from(orders)
        .orderBy(desc(orders.orderDate))
        .limit(5),
    ]);

    new SuccessResponse("SUCCESS", "Dashboard data loaded", {
      totalOrders: totalOrders[0]?.count || 0,
      statusCounts: {
        Unconfirmed: statusCounts[0][0]?.count || 0,
        Confirmed: statusCounts[1][0]?.count || 0,
        Shipped: statusCounts[2][0]?.count || 0,
      },
      dailyProfit: dailyProfit[0]?.profit || 0,
      weeklyProfit: weeklyProfit[0]?.profit || 0,
      deliveryBreakdown,
      platformBreakdown,
      dailyPerformance,
      recentOrders,
    }).send(res);
  } catch (error) {
    logger.error("Failed to load dashboard", error);
    next(error);
  }
};
