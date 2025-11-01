import {
  pgTable,
  serial,
  varchar,
  numeric,
  timestamp,
  integer,
  pgEnum,
  boolean,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { accounts } from "./accounts";
import { categories } from "./categories";

// Frequency: daily, weekly, monthly, yearly
export const recurringFrequencyEnum = pgEnum("recurring_frequency", [
  "DAILY",
  "WEEKLY",
  "MONTHLY",
  "YEARLY",
]);

// Status: active or paused
export const recurringStatusEnum = pgEnum("recurring_status", [
  "ACTIVE",
  "PAUSED",
]);

export const recurringTransactions = pgTable("recurring_transactions", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(), // e.g., "Netflix Subscription"
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  frequency: recurringFrequencyEnum("frequency").notNull().default("MONTHLY"),

  // Category and account references
  categoryId: integer("category_id")
    .references(() => categories.id)
    .notNull(),
  accountId: integer("account_id")
    .references(() => accounts.id)
    .notNull(),

  // Schedule
  nextDate: timestamp("next_date", { withTimezone: true }).notNull(), // Next payment date
  startDate: timestamp("start_date", { withTimezone: true }).notNull(), // When it started
  endDate: timestamp("end_date", { withTimezone: true }), // Optional end date

  status: recurringStatusEnum("status").notNull().default("ACTIVE"),

  // UI fields
  color: varchar("color", { length: 20 }), // for UI visualization
  icon: varchar("icon", { length: 50 }), // icon name for UI
  notes: varchar("notes", { length: 500 }),

  // Auto-create transaction flag
  autoCreate: boolean("auto_create").notNull().default(false), // Automatically create transaction on due date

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

// Track execution history of recurring transactions
export const recurringTransactionHistory = pgTable(
  "recurring_transaction_history",
  {
    id: serial("id").primaryKey(),
    recurringTransactionId: integer("recurring_transaction_id")
      .references(() => recurringTransactions.id, { onDelete: "cascade" })
      .notNull(),
    transactionId: integer("transaction_id"), // Reference to the created transaction (if auto-created)
    executionDate: timestamp("execution_date", { withTimezone: true })
      .notNull()
      .defaultNow(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    status: varchar("status", { length: 50 }).notNull(), // SUCCESS, FAILED, SKIPPED
    notes: varchar("notes", { length: 300 }),

    // Audit fields
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  }
);
