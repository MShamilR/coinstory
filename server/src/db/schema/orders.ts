import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 50 }).notNull(),
  orderDate: timestamp("order_date", { withTimezone: true })
    .defaultNow()
    .notNull(),
  status: varchar("status", { length: 50 }).notNull(), // Unconfirmed, Confirmed, etc.
  platform: varchar("platform", { length: 50 }).notNull(),
  billImageUrl: varchar("bill_image_url", { length: 255 }),

  // Delivery details
  customerDetails: text("customer_details").notNull(),
  customerUrl: varchar("customer_url", { length: 255 }),
  customerLinkName: varchar("customer_link_name", { length: 100 }),
  weight: varchar("weight", { length: 50 }),
  isCOD: boolean("is_cod").notNull(),
  deliveryPartner: varchar("delivery_partner", { length: 50 }),

  // Financial
  trackingNumber: varchar("tracking_number", { length: 100 }),
  collectionAmount: numeric("collection_amount", {
    precision: 10,
    scale: 2,
  }).default("0.00"),
  deliveryCharge: numeric("delivery_charge", {
    precision: 10,
    scale: 2,
  }).default("0.00"),
  productTotal: numeric("product_total", { precision: 10, scale: 2 }).default(
    "0.00"
  ),
  profit: numeric("profit", { precision: 10, scale: 2 }).default("0.00"),
  codPaid: boolean("cod_paid"),

  notes: text("notes"),
  createdByUserId: serial("created_by_user_id").references(() => users.id),
});
