"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderProducts = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const pg_core_2 = require("drizzle-orm/pg-core");
const orders_1 = require("./orders");
exports.orderProducts = (0, pg_core_2.pgTable)("order_products", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    orderId: (0, pg_core_1.integer)("order_id")
        .references(() => orders_1.orders.id)
        .notNull(),
    name: (0, pg_core_1.varchar)("name", { length: 255 }).notNull(),
    internalCode: (0, pg_core_1.varchar)("internal_code", { length: 100 }),
    quantity: (0, pg_core_1.integer)("quantity").notNull(),
    unitPriceAtPurchase: (0, pg_core_1.numeric)("unit_price_at_purchase", {
        precision: 10,
        scale: 2,
    }).notNull(),
    unitPriceAtSale: (0, pg_core_1.numeric)("unit_price_at_sale", {
        precision: 10,
        scale: 2,
    }).notNull(),
    unitProfit: (0, pg_core_1.numeric)("unit_profit", {
        precision: 10,
        scale: 2,
    }).notNull(),
});
