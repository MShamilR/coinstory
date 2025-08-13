import { integer, numeric, serial, varchar } from "drizzle-orm/pg-core";

import { pgTable } from "drizzle-orm/pg-core";
import { orders } from "./orders";

export const orderProducts = pgTable("order_products", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .references(() => orders.id)
    .notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  internalCode: varchar("internal_code", { length: 100 }),
  quantity: integer("quantity").notNull(),
  unitPriceAtPurchase: numeric("unit_price_at_purchase", {
    precision: 10,
    scale: 2,
  }).notNull(),
  unitPriceAtSale: numeric("unit_price_at_sale", {
    precision: 10,
    scale: 2,
  }).notNull(),
  unitProfit: numeric("unit_profit", {
    precision: 10,
    scale: 2,
  }).notNull(),
});
