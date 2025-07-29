import { numeric, pgTable, serial, text } from "drizzle-orm/pg-core";
import { products } from "./products";
import { orders } from "./orders";

export const orderProducts = pgTable("order_products", {
  id: serial("id").primaryKey(),
  orderId: serial("order_id")
    .references(() => orders.id)
    .notNull(),
  productId: serial("product_id")
    .references(() => products.id)
    .notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPriceAtPurchase: numeric("unit_price_at_purchase", {
    precision: 10,
    scale: 2,
  }).notNull(),
  note: text("note"),
});
