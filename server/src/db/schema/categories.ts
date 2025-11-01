import {
  pgTable,
  serial,
  varchar,
  timestamp,
  integer,
  pgEnum,
} from "drizzle-orm/pg-core";
import { users } from "./users";

// Transaction types
export const transactionTypes = ["INCOME", "EXPENSE"] as const;
export const transactionTypeEnum = pgEnum("transaction_type", transactionTypes);

// Predefined income categories
export const incomeCategories = [
  "SALARY",
  "FREELANCE",
  "BUSINESS",
  "INVESTMENT",
  "GIFT",
  "REFUND",
  "OTHER_INCOME",
] as const;

// Predefined expense categories
export const expenseCategories = [
  "FOOD",
  "TRANSPORT",
  "SHOPPING",
  "ENTERTAINMENT",
  "BILLS",
  "HEALTHCARE",
  "EDUCATION",
  "GROCERIES",
  "RENT",
  "UTILITIES",
  "SUBSCRIPTION",
  "TRAVEL",
  "OTHER_EXPENSE",
] as const;

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  type: transactionTypeEnum("type").notNull(), // INCOME or EXPENSE
  color: varchar("color", { length: 20 }), // for UI visualization
  icon: varchar("icon", { length: 50 }), // icon name for UI
  isDefault: boolean("is_default").notNull().default(false), // system default categories

  // Audit fields
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
