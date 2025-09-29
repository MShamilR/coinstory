import { relations } from "drizzle-orm";
import {
  serial,
  varchar,
  numeric,
  timestamp,
  pgTable,
  pgEnum,
  integer,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { orders } from "./orders";

export const costCategories = [
  "INVENTORY",
  "MARKETING",
  "SHIPPING",
  "PACKAGING",
  "UTILITIES",
  "RENT",
  "SALARIES",
  "EQUIPMENT",
  "SOFTWARE",
  "MISCELLANEOUS",
] as const;

export const costCategoriesEnum = pgEnum("cost_category", costCategories);

export const costs = pgTable("costs", {
  id: serial("id").primaryKey().notNull(),
  date: timestamp("date").notNull(),
  category: costCategoriesEnum("category").notNull(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  orderId: integer("order_id").references(() => orders.id),
  createdBy: integer("created_by")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const costsRelations = relations(costs, ({ one }) => ({
  creator: one(users, {
    fields: [costs.createdBy],
    references: [users.id],
  }),
  order: one(orders, {
    fields: [costs.orderId],
    references: [orders.id],
  }),
}));
