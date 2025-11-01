import {
  pgTable,
  serial,
  varchar,
  numeric,
  timestamp,
  integer,
  pgEnum,
  text,
} from "drizzle-orm/pg-core";
import { users } from "./users";

// Goal status: active, completed, or paused
export const goalStatusEnum = pgEnum("goal_status", [
  "ACTIVE",
  "COMPLETED",
  "PAUSED",
]);

// Goal categories
export const goalCategoryEnum = pgEnum("goal_category", [
  "TRAVEL",
  "HOUSING",
  "EDUCATION",
  "VEHICLE",
  "SAVINGS",
  "EMERGENCY",
  "INVESTMENT",
  "OTHER",
]);

export const savingsGoals = pgTable("savings_goals", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  targetAmount: numeric("target_amount", { precision: 12, scale: 2 }).notNull(),
  currentAmount: numeric("current_amount", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  targetDate: timestamp("target_date", { withTimezone: true }).notNull(),
  category: goalCategoryEnum("category").notNull().default("OTHER"),
  status: goalStatusEnum("status").notNull().default("ACTIVE"),
  color: varchar("color", { length: 20 }), // for UI visualization
  icon: varchar("icon", { length: 50 }), // icon name for UI
  notes: varchar("notes", { length: 500 }),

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

// Contributions to savings goals (track each deposit)
export const goalContributions = pgTable("goal_contributions", {
  id: serial("id").primaryKey(),
  goalId: integer("goal_id")
    .references(() => savingsGoals.id, { onDelete: "cascade" })
    .notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  contributionDate: timestamp("contribution_date", { withTimezone: true })
    .notNull()
    .defaultNow(),
  note: varchar("note", { length: 300 }),

  // Audit fields
  createdBy: integer("created_by")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
