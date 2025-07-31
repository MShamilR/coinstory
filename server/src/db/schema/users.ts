import { relations } from "drizzle-orm";
import { serial, varchar, boolean, pgTable, pgEnum } from "drizzle-orm/pg-core";

// Basic roles for a small business portal
export const appRoles = ["ADMIN", "STAFF"] as const;
export const rolesEnum = pgEnum("role", appRoles);

export const users = pgTable("users", {
  id: serial("id").primaryKey().notNull(),
  firstName: varchar("first_name", { length: 100 }).notNull(),
  lastName: varchar("last_name", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 256 }).notNull(),
  refreshToken: varchar("refresh_token", { length: 256 }),
  role: rolesEnum("role").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
});

export const usersRelations = relations(users, () => ({}));
