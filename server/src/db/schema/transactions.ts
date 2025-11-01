import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  timestamp,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";
import { accounts } from "./accounts";
import { categories, transactionTypeEnum } from "./categories";
import { users } from "./users";

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: transactionTypeEnum("type").notNull(), // INCOME or EXPENSE
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  date: timestamp("date", { withTimezone: true }).notNull(),

  // Category and account references
  categoryId: integer("category_id")
    .references(() => categories.id)
    .notNull(),
  accountId: integer("account_id")
    .references(() => accounts.id)
    .notNull(),

  // Description and notes
  description: varchar("description", { length: 200 }),
  notes: text("notes"),

  // Attachments (receipts, bills, etc.)
  attachmentUrl: varchar("attachment_url", { length: 500 }),

  // Tags for additional organization
  tags: jsonb("tags"), // ["groceries", "monthly", "essential"]

  // Custom fields (flexible JSONB storage)
  customFields: jsonb("custom_fields"),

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
