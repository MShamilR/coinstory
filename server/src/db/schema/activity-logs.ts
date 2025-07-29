import {
  pgTable,
  serial,
  timestamp,
  varchar,
  text,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { relations } from "drizzle-orm";

export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey().notNull(),
  userId: integer("user_id")
    .references(() => users.id)
    .notNull(),
  time: timestamp("time", { withTimezone: true }).defaultNow().notNull(),
  module: varchar("module", { length: 100 }).notNull(), // e.g. "orders", "products"
  action: varchar("action", { length: 100 }).notNull(), // e.g. "create", "update", "delete"
  description: text("description").notNull(), // more context on the action
  status: varchar("status", { length: 50 }).notNull(), // e.g. "success", "failure"
  ipAddress: varchar("ip_address", { length: 45 }), // supports IPv6 too
  userAgent: text("user_agent"), // browser, device info
  metadata: jsonb("metadata").$type<Record<string, any>>(), // any extra data
});

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));
