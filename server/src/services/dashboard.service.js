"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardService = void 0;
const setup_1 = require("../db/setup");
const orders_1 = require("../db/schema/orders");
const drizzle_orm_1 = require("drizzle-orm");
class DashboardService {
    getStats(startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            // Get total orders and status counts
            const statusCounts = yield setup_1.db
                .select({
                status: orders_1.orders.status,
                count: (0, drizzle_orm_1.sql) `count(*)`,
                totalProfit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, new Date(startDate)), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date(endDate + " 23:59:59"))))
                .groupBy(orders_1.orders.status);
            // Initialize counts
            let totalOrders = 0;
            let unconfirmed = 0;
            let confirmed = 0;
            let shipped = 0;
            let returned = 0;
            let fakeOrders = 0;
            let monthlyProfit = 0;
            // Process status counts
            statusCounts.forEach((item) => {
                const count = Number(item.count);
                totalOrders += count;
                monthlyProfit += Number(item.totalProfit);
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
            // Get COD pending orders (confirmed or shipped with COD = true)
            const [codResult] = yield setup_1.db
                .select({
                count: (0, drizzle_orm_1.sql) `count(*)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, new Date(startDate)), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date(endDate + " 23:59:59")), (0, drizzle_orm_1.eq)(orders_1.orders.isCOD, true), (0, drizzle_orm_1.sql) `${orders_1.orders.status} IN ('CONFIRMED', 'SHIPPED')`));
            const codPending = Number((codResult === null || codResult === void 0 ? void 0 : codResult.count) || 0);
            // Get today's profit
            const today = new Date().toISOString().split("T")[0];
            const [dailyResult] = yield setup_1.db
                .select({
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, new Date(today)), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date(today + " 23:59:59"))));
            const dailyProfit = Number((dailyResult === null || dailyResult === void 0 ? void 0 : dailyResult.profit) || 0);
            // Get this week's profit (last 7 days)
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            const [weeklyResult] = yield setup_1.db
                .select({
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, weekAgo), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date())));
            const weeklyProfit = Number((weeklyResult === null || weeklyResult === void 0 ? void 0 : weeklyResult.profit) || 0);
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
            };
        });
    }
    getDeliveryPartnerBreakdown(startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            const breakdown = yield setup_1.db
                .select({
                partner: orders_1.orders.deliveryPartner,
                orders: (0, drizzle_orm_1.sql) `count(*)`,
                revenue: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.orderTotal}), 0)`,
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, new Date(startDate)), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date(endDate + " 23:59:59")), (0, drizzle_orm_1.sql) `${orders_1.orders.deliveryPartner} IS NOT NULL`))
                .groupBy(orders_1.orders.deliveryPartner)
                .orderBy((0, drizzle_orm_1.desc)((0, drizzle_orm_1.sql) `count(*)`));
            return breakdown.map((item) => ({
                partner: item.partner || "Unknown",
                orders: Number(item.orders),
                revenue: Number(item.revenue),
                profit: Number(item.profit),
            }));
        });
    }
    getPlatformBreakdown(startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            const breakdown = yield setup_1.db
                .select({
                platform: orders_1.orders.platform,
                orders: (0, drizzle_orm_1.sql) `count(*)`,
                revenue: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.orderTotal}), 0)`,
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, new Date(startDate)), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date(endDate + " 23:59:59"))))
                .groupBy(orders_1.orders.platform)
                .orderBy((0, drizzle_orm_1.desc)((0, drizzle_orm_1.sql) `count(*)`));
            return breakdown.map((item) => ({
                platform: item.platform,
                orders: Number(item.orders),
                revenue: Number(item.revenue),
                profit: Number(item.profit),
            }));
        });
    }
    getDailyTrends(startDate, endDate) {
        return __awaiter(this, void 0, void 0, function* () {
            const trends = yield setup_1.db
                .select({
                date: (0, drizzle_orm_1.sql) `date(${orders_1.orders.placedAt})`,
                orders: (0, drizzle_orm_1.sql) `count(*)`,
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
                revenue: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.orderTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.gte)(orders_1.orders.placedAt, new Date(startDate)), (0, drizzle_orm_1.lte)(orders_1.orders.placedAt, new Date(endDate + " 23:59:59"))))
                .groupBy((0, drizzle_orm_1.sql) `date(${orders_1.orders.placedAt})`)
                .orderBy((0, drizzle_orm_1.sql) `date(${orders_1.orders.placedAt})`);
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
        });
    }
    getRecentOrders() {
        return __awaiter(this, arguments, void 0, function* (limit = 5) {
            const recentOrders = yield setup_1.db
                .select({
                id: orders_1.orders.id,
                orderNumber: orders_1.orders.orderNumber,
                placedAt: orders_1.orders.placedAt,
                status: orders_1.orders.status,
                platform: orders_1.orders.platform,
                orderTotal: orders_1.orders.orderTotal,
                profitTotal: orders_1.orders.profitTotal,
                customerName: orders_1.orders.customerName,
                customerPhone: orders_1.orders.customerPhone,
                deliveryPartner: orders_1.orders.deliveryPartner,
                trackingNumber: orders_1.orders.trackingNumber,
                isCOD: orders_1.orders.isCOD,
            })
                .from(orders_1.orders)
                .orderBy((0, drizzle_orm_1.desc)(orders_1.orders.placedAt))
                .limit(limit);
            return recentOrders.map((order) => (Object.assign(Object.assign({}, order), { orderTotal: Number(order.orderTotal || 0), profitTotal: Number(order.profitTotal || 0) })));
        });
    }
}
exports.dashboardService = new DashboardService();
