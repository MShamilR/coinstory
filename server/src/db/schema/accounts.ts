import {
  pgTable,
  serial,
  varchar,
  numeric,
  timestamp,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(), // e.g., "Cash", "Bank Account", "Credit Card"
  type: varchar("type", { length: 50 }).notNull(), // CASH, BANK, CREDIT_CARD, DIGITAL_WALLET, OTHER
  balance: numeric("balance", { precision: 12, scale: 2 }).notNull().default("0"),
  currency: varchar("currency", { length: 3 }).notNull().default("LKR"), // LKR, USD, EUR, etc.
  color: varchar("color", { length: 20 }), // for UI visualization
  icon: varchar("icon", { length: 50 }), // icon name for UI
  isActive: boolean("is_active").notNull().default(true),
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
