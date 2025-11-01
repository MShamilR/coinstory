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

// Type: debtor (someone owes you) or creditor (you owe someone)
export const borrowedTypeEnum = pgEnum("borrowed_type", ["DEBTOR", "CREDITOR"]);

// Contact type: person or company
export const contactTypeEnum = pgEnum("contact_type", ["PERSON", "COMPANY"]);

// Status: pending, overdue, or settled
export const borrowedStatusEnum = pgEnum("borrowed_status", [
  "PENDING",
  "OVERDUE",
  "SETTLED",
]);

// Main borrowed money table
export const borrowedMoney = pgTable("borrowed_money", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(), // Contact name
  type: borrowedTypeEnum("type").notNull(), // DEBTOR or CREDITOR
  contactType: contactTypeEnum("contact_type").notNull(), // PERSON or COMPANY
  totalAmount: numeric("total_amount", { precision: 12, scale: 2 }).notNull(),
  paidAmount: numeric("paid_amount", { precision: 12, scale: 2 })
    .notNull()
    .default("0"),
  reason: varchar("reason", { length: 300 }).notNull(), // Reason for borrowing/lending
  date: timestamp("date", { withTimezone: true }).notNull(), // Date of borrowing/lending
  dueDate: timestamp("due_date", { withTimezone: true }).notNull(), // Due date
  status: borrowedStatusEnum("status").notNull().default("PENDING"),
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

// Payment history for borrowed money (installments)
export const borrowedPayments = pgTable("borrowed_payments", {
  id: serial("id").primaryKey(),
  borrowedMoneyId: integer("borrowed_money_id")
    .references(() => borrowedMoney.id, { onDelete: "cascade" })
    .notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date", { withTimezone: true }).notNull(),
  note: varchar("note", { length: 300 }),

  // Audit fields
  createdBy: integer("created_by")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
