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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleGetDashboard = void 0;
const setup_1 = require("../../db/setup");
const orders_1 = require("../../db/schema/orders");
const drizzle_orm_1 = require("drizzle-orm");
const api_response_1 = require("../../core/api-response");
const logger_1 = __importDefault(require("../../utils/logger"));
const logger = (0, logger_1.default)("dashboard-controller");
const handleGetDashboard = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    try {
        const today = new Date();
        const startOfWeek = new Date();
        startOfWeek.setDate(today.getDate() - today.getDay() + 1); // Monday
        startOfWeek.setHours(0, 0, 0, 0);
        const statuses = ["UNCONFIRMED", "CONFIRMED", "SHIPPED"];
        const [totalOrders, statusCounts, dailyProfit, weeklyProfit, deliveryBreakdown, platformBreakdown, dailyPerformance, recentOrders,] = yield Promise.all([
            setup_1.db.select({ count: (0, drizzle_orm_1.sql) `count(*)` }).from(orders_1.orders),
            Promise.all(statuses.map((status) => setup_1.db
                .select({ count: (0, drizzle_orm_1.sql) `count(*)` })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.eq)(orders_1.orders.status, status)))),
            setup_1.db
                .select({
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.sql) `date(${orders_1.orders.placedAt}) = current_date`),
            setup_1.db
                .select({
                profit: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.profitTotal}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.between)(orders_1.orders.placedAt, (0, drizzle_orm_1.sql) `${startOfWeek.toISOString()}::timestamp`, (0, drizzle_orm_1.sql) `${today.toISOString()}::timestamp`)),
            setup_1.db
                .select({
                deliveryPartner: orders_1.orders.deliveryPartner,
                orderCount: (0, drizzle_orm_1.sql) `count(*)`,
                totalRevenue: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.collectionAmount}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.between)(orders_1.orders.placedAt, (0, drizzle_orm_1.sql) `${startOfWeek.toISOString()}::timestamp`, (0, drizzle_orm_1.sql) `${today.toISOString()}::timestamp`))
                .groupBy(orders_1.orders.deliveryPartner),
            setup_1.db
                .select({
                platform: orders_1.orders.platform,
                orderCount: (0, drizzle_orm_1.sql) `count(*)`,
                totalRevenue: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.collectionAmount}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.between)(orders_1.orders.placedAt, (0, drizzle_orm_1.sql) `${startOfWeek.toISOString()}::timestamp`, (0, drizzle_orm_1.sql) `${today.toISOString()}::timestamp`))
                .groupBy(orders_1.orders.platform),
            setup_1.db
                .select({
                date: (0, drizzle_orm_1.sql) `to_char(${orders_1.orders.placedAt}, 'YYYY-MM-DD')`,
                orderCount: (0, drizzle_orm_1.sql) `count(*)`,
                totalRevenue: (0, drizzle_orm_1.sql) `coalesce(sum(${orders_1.orders.collectionAmount}), 0)`,
            })
                .from(orders_1.orders)
                .where((0, drizzle_orm_1.between)(orders_1.orders.placedAt, (0, drizzle_orm_1.sql) `${startOfWeek.toISOString()}::timestamp`, (0, drizzle_orm_1.sql) `${today.toISOString()}::timestamp`))
                .groupBy((0, drizzle_orm_1.sql) `date(${orders_1.orders.placedAt})`)
                .orderBy((0, drizzle_orm_1.sql) `date(${orders_1.orders.placedAt})`),
            setup_1.db
                .select({
                id: orders_1.orders.id,
                orderNumber: orders_1.orders.orderNumber,
                customerName: orders_1.orders.customerName,
                platform: orders_1.orders.platform,
                collectionAmount: orders_1.orders.collectionAmount,
                status: orders_1.orders.status,
                orderDate: orders_1.orders.placedAt,
            })
                .from(orders_1.orders)
                .orderBy((0, drizzle_orm_1.desc)(orders_1.orders.placedAt))
                .limit(5),
        ]);
        new api_response_1.SuccessResponse("SUCCESS", "Dashboard data loaded", {
            totalOrders: ((_a = totalOrders[0]) === null || _a === void 0 ? void 0 : _a.count) || 0,
            statusCounts: {
                UNCONFIRMED: ((_b = statusCounts[0][0]) === null || _b === void 0 ? void 0 : _b.count) || 0,
                CONFIRMED: ((_c = statusCounts[1][0]) === null || _c === void 0 ? void 0 : _c.count) || 0,
                SHIPPED: ((_d = statusCounts[2][0]) === null || _d === void 0 ? void 0 : _d.count) || 0,
            },
            dailyProfit: ((_e = dailyProfit[0]) === null || _e === void 0 ? void 0 : _e.profit) || 0,
            weeklyProfit: ((_f = weeklyProfit[0]) === null || _f === void 0 ? void 0 : _f.profit) || 0,
            deliveryBreakdown,
            platformBreakdown,
            dailyPerformance,
            recentOrders,
        }).send(res);
    }
    catch (error) {
        logger.error("Failed to load dashboard", error);
        next(error);
    }
});
exports.handleGetDashboard = handleGetDashboard;
