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
exports.handleGetOrderById = exports.handleGetOrders = void 0;
const setup_1 = require("../../db/setup");
const orders_1 = require("../../db/schema/orders");
const api_response_1 = require("../../core/api-response");
const api_error_1 = require("../../core/api-error");
const drizzle_orm_1 = require("drizzle-orm");
const logger_1 = __importDefault(require("../../utils/logger"));
const products_1 = require("../../db/schema/products");
const order_products_1 = require("../../db/schema/order-products");
const drizzle_orm_2 = require("drizzle-orm");
const logger = (0, logger_1.default)("get-order-details-controller");
const handleGetOrders = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const platform = req.query.platform;
        const status = req.query.status;
        const deliveryPartner = req.query.deliveryPartner;
        const search = req.query.search;
        if (page < 1 || limit < 1) {
            throw new api_error_1.BadRequestError("INVALID_PAGINATION", "Page and limit must be greater than 0");
        }
        const offset = (page - 1) * limit;
        // Build where conditions
        const whereConditions = [];
        if (platform) {
            whereConditions.push((0, drizzle_orm_1.eq)(orders_1.orders.platform, platform));
        }
        if (status) {
            whereConditions.push((0, drizzle_orm_1.eq)(orders_1.orders.status, status));
        }
        if (deliveryPartner) {
            whereConditions.push((0, drizzle_orm_1.eq)(orders_1.orders.deliveryPartner, deliveryPartner));
        }
        if (search) {
            const searchTerm = `%${search}%`;
            whereConditions.push((0, drizzle_orm_2.sql) `(
          ${orders_1.orders.orderNumber} ILIKE ${searchTerm} OR
          ${orders_1.orders.customerName} ILIKE ${searchTerm} OR
          ${orders_1.orders.customerPhone} ILIKE ${searchTerm} OR
          ${orders_1.orders.trackingNumber} ILIKE ${searchTerm}
        )`);
        }
        const whereClause = whereConditions.length > 0 ? (0, drizzle_orm_1.and)(...whereConditions) : undefined;
        const [ordersList, countResult] = yield Promise.all([
            setup_1.db
                .select()
                .from(orders_1.orders)
                .where(whereClause)
                .orderBy((0, drizzle_orm_1.desc)(orders_1.orders.placedAt))
                .limit(limit)
                .offset(offset),
            setup_1.db
                .select({ count: (0, drizzle_orm_2.sql) `count(*)` })
                .from(orders_1.orders)
                .where(whereClause),
        ]);
        // Fetch associated products for each order
        const ordersWithProducts = yield Promise.all(ordersList.map((order) => __awaiter(void 0, void 0, void 0, function* () {
            const products = yield setup_1.db
                .select({
                id: order_products_1.orderProducts.id,
                orderId: order_products_1.orderProducts.orderId,
                name: order_products_1.orderProducts.name,
                internalCode: order_products_1.orderProducts.internalCode,
                quantity: order_products_1.orderProducts.quantity,
                unitPriceAtPurchase: order_products_1.orderProducts.unitPriceAtPurchase,
                unitPriceAtSale: order_products_1.orderProducts.unitPriceAtSale,
                unitProfit: order_products_1.orderProducts.unitProfit,
            })
                .from(order_products_1.orderProducts)
                .where((0, drizzle_orm_1.eq)(order_products_1.orderProducts.orderId, order.id));
            return Object.assign(Object.assign({}, order), { products });
        })));
        const totalCount = (_b = (_a = countResult[0]) === null || _a === void 0 ? void 0 : _a.count) !== null && _b !== void 0 ? _b : 0;
        new api_response_1.SuccessResponse("SUCCESS", "Orders fetched", {
            data: ordersWithProducts,
            pagination: {
                page,
                limit,
                total: totalCount,
                totalPages: Math.ceil(totalCount / limit),
            },
        }).send(res);
    }
    catch (error) {
        next(error);
    }
});
exports.handleGetOrders = handleGetOrders;
const handleGetOrderById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const orderId = parseInt(req.params.id);
        if (isNaN(orderId)) {
            throw new api_error_1.BadRequestError("INVALID_ID", "Order ID must be a number");
        }
        const order = yield setup_1.db.query.orders.findFirst({
            where: (0, drizzle_orm_1.eq)(orders_1.orders.id, orderId),
        });
        if (!order) {
            throw new api_error_1.BadRequestError("ORDER_NOT_FOUND", "No order found with that ID");
        }
        const items = yield setup_1.db
            .select({
            id: order_products_1.orderProducts.id,
            orderId: order_products_1.orderProducts.orderId,
            name: order_products_1.orderProducts.name,
            internalCode: order_products_1.orderProducts.internalCode,
            quantity: order_products_1.orderProducts.quantity,
            unitPriceAtPurchase: order_products_1.orderProducts.unitPriceAtPurchase,
            unitPriceAtSale: order_products_1.orderProducts.unitPriceAtSale,
            unitProfit: order_products_1.orderProducts.unitProfit,
            productName: products_1.products.name,
        })
            .from(order_products_1.orderProducts)
            .where((0, drizzle_orm_1.eq)(order_products_1.orderProducts.orderId, orderId))
            .leftJoin(products_1.products, (0, drizzle_orm_1.eq)(order_products_1.orderProducts.internalCode, products_1.products.id));
        new api_response_1.SuccessResponse("SUCCESS", "Order fetched", {
            order,
            products: items,
        }).send(res);
    }
    catch (error) {
        next(error);
    }
});
exports.handleGetOrderById = handleGetOrderById;
