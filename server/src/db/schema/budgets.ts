import {
  pgTable,
  serial,
  varchar,
  numeric,
  timestamp,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { categories } from "./categories";

// Budget period: monthly or yearly
export const budgetPeriodEnum = pgEnum("budget_period", ["MONTHLY", "YEARLY"]);

export const budgets = pgTable("budgets", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id")
    .references(() => categories.id, { onDelete: "cascade" })
    .notNull(),
  limitAmount: numeric("limit_amount", { precision: 12, scale: 2 }).notNull(), // Budget limit
  period: budgetPeriodEnum("period").notNull().default("MONTHLY"),
  color: varchar("color", { length: 20 }), // for UI visualization
  icon: varchar("icon", { length: 50 }), // icon name for UI
  notes: varchar("notes", { length: 500 }),

  // Alert settings
  alertThreshold: numeric("alert_threshold", { precision: 5, scale: 2 }).default(
    "80.00"
  ), // Alert when 80% spent

  // Audit fields
  createdBy: integer("created_by")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
