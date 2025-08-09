import { integer, numeric, serial, varchar } from "drizzle-orm/pg-core";

import { pgTable } from "drizzle-orm/pg-core";
import { orders } from "./orders";

export const orderProducts = pgTable("order_products", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .references(() => orders.id)
    .notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPriceAtPurchase: numeric("unit_price_at_purchase", {
    precision: 10,
    scale: 2,
  }).notNull(),
  unitPriceAtSale: numeric("unit_price_at_sale", {
    precision: 10,
    scale: 2,
  }),
  unitProfit: numeric("unit_profit", {
    precision: 10,
    scale: 2,
  }),
  note: varchar("note", { length: 255 }),
});
