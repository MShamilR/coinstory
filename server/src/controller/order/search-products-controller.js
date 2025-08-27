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
exports.handleSearchProducts = void 0;
const setup_1 = require("../../db/setup");
const order_products_1 = require("../../db/schema/order-products");
const drizzle_orm_1 = require("drizzle-orm");
const api_response_1 = require("../../core/api-response");
const logger_1 = __importDefault(require("../../utils/logger"));
const logger = (0, logger_1.default)("search-products-controller");
const handleSearchProducts = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { query } = req.query;
        if (!query || typeof query !== 'string' || query.length < 2) {
            new api_response_1.SuccessResponse("SUCCESS", "Search results", []).send(res);
            return;
        }
        // Get distinct products that match the search query
        const products = yield setup_1.db
            .selectDistinct({
            name: order_products_1.orderProducts.name,
            internalCode: order_products_1.orderProducts.internalCode,
            unitPriceAtPurchase: order_products_1.orderProducts.unitPriceAtPurchase,
            unitPriceAtSale: order_products_1.orderProducts.unitPriceAtSale,
            unitProfit: order_products_1.orderProducts.unitProfit,
        })
            .from(order_products_1.orderProducts)
            .where((0, drizzle_orm_1.sql) `LOWER(${order_products_1.orderProducts.name}) LIKE LOWER(${'%' + query + '%'}) 
            OR LOWER(${order_products_1.orderProducts.internalCode}) LIKE LOWER(${'%' + query + '%'})`)
            .limit(10)
            .orderBy(order_products_1.orderProducts.name);
        new api_response_1.SuccessResponse("SUCCESS", "Search results", products).send(res);
    }
    catch (error) {
        next(error);
    }
});
exports.handleSearchProducts = handleSearchProducts;
