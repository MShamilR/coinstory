"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usersRelations = exports.users = exports.rolesEnum = exports.appRoles = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const pg_core_1 = require("drizzle-orm/pg-core");
// Basic roles for a small business portal
exports.appRoles = ["ADMIN", "STAFF"];
exports.rolesEnum = (0, pg_core_1.pgEnum)("role", exports.appRoles);
exports.users = (0, pg_core_1.pgTable)("users", {
    id: (0, pg_core_1.serial)("id").primaryKey().notNull(),
    firstName: (0, pg_core_1.varchar)("first_name", { length: 100 }).notNull(),
    lastName: (0, pg_core_1.varchar)("last_name", { length: 100 }).notNull(),
    email: (0, pg_core_1.varchar)("email", { length: 100 }).unique().notNull(),
    passwordHash: (0, pg_core_1.varchar)("password_hash", { length: 256 }).notNull(),
    refreshToken: (0, pg_core_1.varchar)("refresh_token", { length: 256 }),
    role: (0, exports.rolesEnum)("role").notNull(),
    isActive: (0, pg_core_1.boolean)("is_active").default(true).notNull(),
});
exports.usersRelations = (0, drizzle_orm_1.relations)(exports.users, () => ({}));
