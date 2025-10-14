import { db } from "../db/setup";
import { orders } from "../db/schema/orders";
import { orderProducts } from "../db/schema/order-products";
import { costs } from "../db/schema/costs";
import { sql, gte, lte, desc, and, eq, notInArray } from "drizzle-orm";
import {
  parseDateAsColombo,
  getEndOfDayColombo,
  formatDateColombo,
} from "../utils/timezone";

export type DashboardStats = {
  totalOrders: number;
  unconfirmed: number;
  confirmed: number;
  shipped: number;
  returned: number;
  fakeOrders: number;
  codPending: number;
  dailyProfit: number;
  weeklyProfit: number;
  monthlyProfit: number;
  monthlyGrossProfit: number;
  monthlyCosts: number;
  monthlyNetProfit: number;
};

export type DeliveryPartnerBreakdown = {
  partner: string;
  orders: number;
  revenue: number;
  profit: number;
};

export type PlatformBreakdown = {
  platform: string;
  orders: number;
  revenue: number;
  profit: number;
};

export type DailyTrend = {
  date: string;
  day: string;
  orders: number;
  profit: number;
  revenue: number;
};

class DashboardService {
  async getStats(startDate: string, endDate: string): Promise<DashboardStats> {
    // Convert dates to Colombo timezone
    console.log('[getStats] Pre-parsed dates:', { startDate, endDate });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log('[getStats] Post-parsed dates:', { startDateColombo, endDateColombo });

    // Get total orders and status counts (no exclusions for counts)
    const statusCounts = await db
      .select({
        status: orders.status,
        count: sql<number>`count(*)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, startDateColombo),
          lte(orders.confirmedAt, endDateColombo)
        )
      )
      .groupBy(orders.status);

    // Get monthly profit separately with exclusions
    const [monthlyProfitResult] = await db
      .select({
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, startDateColombo),
          lte(orders.confirmedAt, endDateColombo),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      );

    // Get monthly costs
    // Note: costs.date is stored at 00:00:00 (start of day), so we need to include the full end date
    // by comparing with the end of the day timestamp
    const [monthlyCostsResult] = await db
      .select({
        totalCosts: sql<number>`coalesce(sum(${costs.amount}), 0)`,
      })
      .from(costs)
      .where(
        and(gte(costs.date, startDateColombo), lte(costs.date, endDateColombo))
      );

    // Initialize counts
    let totalOrders = 0;
    let unconfirmed = 0;
    let confirmed = 0;
    let shipped = 0;
    let returned = 0;
    let fakeOrders = 0;

    // Process status counts
    statusCounts.forEach((item) => {
      const count = Number(item.count);
      totalOrders += count;

      switch (item.status) {
        case "UNCONFIRMED":
          unconfirmed = count;
          break;
        case "CONFIRMED":
          confirmed = count;
          break;
        case "SHIPPED":
          shipped = count;
          break;
        case "RETURNED":
          returned = count;
          break;
        case "FAKE_ORDER":
          fakeOrders = count;
          break;
      }
    });

    const monthlyProfit = Number(monthlyProfitResult?.profit || 0);
    const monthlyGrossProfit = monthlyProfit; // monthlyGrossProfit is the same as monthlyProfit (from profitTotal)
    const monthlyCosts = Number(monthlyCostsResult?.totalCosts || 0);
    const monthlyNetProfit = monthlyProfit - monthlyCosts;

    // Get COD pending orders (confirmed or shipped with COD = true)
    const [codResult] = await db
      .select({
        count: sql<number>`count(*)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, startDateColombo),
          lte(orders.confirmedAt, endDateColombo),
          eq(orders.isCOD, true),
          sql`${orders.status} IN ('CONFIRMED', 'SHIPPED')`
        )
      );

    const codPending = Number(codResult?.count || 0);

    // Get today's profit (in Colombo timezone)
    const today = formatDateColombo(new Date());
    const todayStart = parseDateAsColombo(today);
    const todayEnd = getEndOfDayColombo(today);

    const [dailyResult] = await db
      .select({
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, todayStart),
          lte(orders.confirmedAt, todayEnd),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      );

    const dailyProfit = Number(dailyResult?.profit || 0);

    // Get this week's profit (last 7 days in Colombo timezone)
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const weekAgoStr = formatDateColombo(weekAgo);
    const weekAgoStart = parseDateAsColombo(weekAgoStr);

    const [weeklyResult] = await db
      .select({
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, weekAgoStart),
          lte(orders.confirmedAt, todayEnd),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      );

    const weeklyProfit = Number(weeklyResult?.profit || 0);

    return {
      totalOrders,
      unconfirmed,
      confirmed,
      shipped,
      returned,
      fakeOrders,
      codPending,
      dailyProfit,
      weeklyProfit,
      monthlyProfit,
      monthlyGrossProfit,
      monthlyCosts,
      monthlyNetProfit,
    };
  }

  async getDeliveryPartnerBreakdown(
    startDate: string,
    endDate: string
  ): Promise<DeliveryPartnerBreakdown[]> {
    console.log('[getDeliveryPartnerBreakdown] Pre-parsed dates:', { startDate, endDate });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log('[getDeliveryPartnerBreakdown] Post-parsed dates:', { startDateColombo, endDateColombo });

    const breakdown = await db
      .select({
        partner: orders.deliveryPartner,
        orders: sql<number>`count(*)`,
        revenue: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, startDateColombo),
          lte(orders.confirmedAt, endDateColombo),
          sql`${orders.deliveryPartner} IS NOT NULL`,
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      )
      .groupBy(orders.deliveryPartner)
      .orderBy(desc(sql`count(*)`));

    return breakdown.map((item) => ({
      partner: item.partner || "Unknown",
      orders: Number(item.orders),
      revenue: Number(item.revenue),
      profit: Number(item.profit),
    }));
  }

  async getPlatformBreakdown(
    startDate: string,
    endDate: string
  ): Promise<PlatformBreakdown[]> {
    console.log('[getPlatformBreakdown] Pre-parsed dates:', { startDate, endDate });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log('[getPlatformBreakdown] Post-parsed dates:', { startDateColombo, endDateColombo });

    const breakdown = await db
      .select({
        platform: orders.platform,
        orders: sql<number>`count(*)`,
        revenue: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, startDateColombo),
          lte(orders.confirmedAt, endDateColombo),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      )
      .groupBy(orders.platform)
      .orderBy(desc(sql`count(*)`));

    return breakdown.map((item) => ({
      platform: item.platform,
      orders: Number(item.orders),
      revenue: Number(item.revenue),
      profit: Number(item.profit),
    }));
  }

  async getDailyTrends(
    startDate: string,
    endDate: string
  ): Promise<DailyTrend[]> {
    console.log('[getDailyTrends] Pre-parsed dates:', { startDate, endDate });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log('[getDailyTrends] Post-parsed dates:', { startDateColombo, endDateColombo });

    const trends = await db
      .select({
        date: sql<string>`date(${orders.confirmedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Colombo')`,
        orders: sql<number>`count(*)`,
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
        revenue: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.confirmedAt, startDateColombo),
          lte(orders.confirmedAt, endDateColombo),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      )
      .groupBy(
        sql`date(${orders.confirmedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Colombo')`
      )
      .orderBy(
        sql`date(${orders.confirmedAt} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Colombo')`
      );

    return trends.map((item) => {
      const date = new Date(item.date);
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

      return {
        date: item.date,
        day: dayNames[date.getDay()],
        orders: Number(item.orders),
        profit: Number(item.profit),
        revenue: Number(item.revenue),
      };
    });
  }

  async getRecentOrders(limit: number = 5) {
    const recentOrders = await db
      .select({
        id: orders.id,
        orderNumber: orders.orderNumber,
        placedAt: orders.confirmedAt,
        status: orders.status,
        platform: orders.platform,
        orderTotal: orders.orderTotal,
        profitTotal: orders.profitTotal,
        customerName: orders.customerName,
        customerPhone: orders.customerPhone,
        deliveryPartner: orders.deliveryPartner,
        trackingNumber: orders.trackingNumber,
        isCOD: orders.isCOD,
      })
      .from(orders)
      .orderBy(desc(orders.confirmedAt))
      .limit(limit);

    return recentOrders.map((order) => ({
      ...order,
      orderTotal: Number(order.orderTotal || 0),
      profitTotal: Number(order.profitTotal || 0),
    }));
  }
}

export const dashboardService = new DashboardService();
