"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activityLogsRelations = exports.activityLogs = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const users_1 = require("./users");
const drizzle_orm_1 = require("drizzle-orm");
exports.activityLogs = (0, pg_core_1.pgTable)("activity_logs", {
    id: (0, pg_core_1.serial)("id").primaryKey().notNull(),
    userId: (0, pg_core_1.integer)("user_id")
        .references(() => users_1.users.id)
        .notNull(),
    time: (0, pg_core_1.timestamp)("time", { withTimezone: true }).defaultNow().notNull(),
    module: (0, pg_core_1.varchar)("module", { length: 100 }).notNull(), // e.g. "orders", "products"
    action: (0, pg_core_1.varchar)("action", { length: 100 }).notNull(), // e.g. "create", "update", "delete"
    description: (0, pg_core_1.text)("description").notNull(), // more context on the action
    status: (0, pg_core_1.varchar)("status", { length: 50 }).notNull(), // e.g. "success", "failure"
    ipAddress: (0, pg_core_1.varchar)("ip_address", { length: 45 }), // supports IPv6 too
    userAgent: (0, pg_core_1.text)("user_agent"), // browser, device info
    metadata: (0, pg_core_1.jsonb)("metadata").$type(), // any extra data
});
exports.activityLogsRelations = (0, drizzle_orm_1.relations)(exports.activityLogs, ({ one }) => ({
    user: one(users_1.users, {
        fields: [exports.activityLogs.userId],
        references: [users_1.users.id],
    }),
}));
