import { db } from "../db/setup";
import { orders } from "../db/schema/orders";
import { orderProducts } from "../db/schema/order-products";
import { costs } from "../db/schema/costs";
import { sql, gte, lte, desc, and, eq, notInArray } from "drizzle-orm";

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
    // Get total orders and status counts (no exclusions for counts)
    const statusCounts = await db
      .select({
        status: orders.status,
        count: sql<number>`count(*)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59"))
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
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59")),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      );

    // Get monthly gross profit (revenue/orderTotal)
    const [monthlyGrossProfitResult] = await db
      .select({
        grossProfit: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59")),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      );

    // Get monthly costs
    const [monthlyCostsResult] = await db
      .select({
        totalCosts: sql<number>`coalesce(sum(${costs.amount}), 0)`,
      })
      .from(costs)
      .where(
        and(
          gte(costs.date, new Date(startDate)),
          lte(costs.date, new Date(endDate + " 23:59:59"))
        )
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
    const monthlyGrossProfit = Number(monthlyGrossProfitResult?.grossProfit || 0);
    const monthlyCosts = Number(monthlyCostsResult?.totalCosts || 0);
    const monthlyNetProfit = monthlyGrossProfit - monthlyCosts;

    // Get COD pending orders (confirmed or shipped with COD = true)
    const [codResult] = await db
      .select({
        count: sql<number>`count(*)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59")),
          eq(orders.isCOD, true),
          sql`${orders.status} IN ('CONFIRMED', 'SHIPPED')`
        )
      );

    const codPending = Number(codResult?.count || 0);

    // Get today's profit
    const today = new Date().toISOString().split("T")[0];
    const [dailyResult] = await db
      .select({
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.placedAt, new Date(today)),
          lte(orders.placedAt, new Date(today + " 23:59:59")),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      );

    const dailyProfit = Number(dailyResult?.profit || 0);

    // Get this week's profit (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const [weeklyResult] = await db
      .select({
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.placedAt, weekAgo),
          lte(orders.placedAt, new Date()),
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
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59")),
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
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59")),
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

  async getDailyTrends(startDate: string, endDate: string): Promise<DailyTrend[]> {
    const trends = await db
      .select({
        date: sql<string>`date(${orders.placedAt})`,
        orders: sql<number>`count(*)`,
        profit: sql<number>`coalesce(sum(${orders.profitTotal}), 0)`,
        revenue: sql<number>`coalesce(sum(${orders.orderTotal}), 0)`,
      })
      .from(orders)
      .where(
        and(
          gte(orders.placedAt, new Date(startDate)),
          lte(orders.placedAt, new Date(endDate + " 23:59:59")),
          notInArray(orders.status, ["UNCONFIRMED", "FAKE_ORDER", "RETURNED"])
        )
      )
      .groupBy(sql`date(${orders.placedAt})`)
      .orderBy(sql`date(${orders.placedAt})`);

    return trends.map((item) => {
      const date = new Date(item.date);
      const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      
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
        placedAt: orders.placedAt,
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
      .orderBy(desc(orders.placedAt))
      .limit(limit);

    return recentOrders.map((order) => ({
      ...order,
      orderTotal: Number(order.orderTotal || 0),
      profitTotal: Number(order.profitTotal || 0),
    }));
  }
}

export const dashboardService = new DashboardService();