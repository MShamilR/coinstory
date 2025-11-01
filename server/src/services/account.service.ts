import { db } from "../db/setup";
import { accounts } from "../db/schema/accounts";
import { users } from "../db/schema/users";
import { sql, eq, desc } from "drizzle-orm";
import {
  getColomboTimestamp,
  formatTimestampColombo,
} from "../utils/timezone";

export type CreateAccountData = {
  name: string;
  type: "CASH" | "BANK" | "CREDIT_CARD" | "DIGITAL_WALLET" | "OTHER";
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
  notes?: string;
  createdBy: number;
};

export type UpdateAccountData = {
  name?: string;
  type?: "CASH" | "BANK" | "CREDIT_CARD" | "DIGITAL_WALLET" | "OTHER";
  balance?: number;
  currency?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
  notes?: string;
};

export type AccountWithCreator = {
  id: number;
  name: string;
  type: string;
  balance: string;
  currency: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  notes?: string;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
};

class AccountService {
  async getAccounts(includeInactive: boolean = false): Promise<AccountWithCreator[]> {
    const query = db
      .select({
        id: accounts.id,
        name: accounts.name,
        type: accounts.type,
        balance: accounts.balance,
        currency: accounts.currency,
        color: accounts.color,
        icon: accounts.icon,
        isActive: accounts.isActive,
        notes: accounts.notes,
        createdBy: accounts.createdBy,
        createdAt: sql<string>`${accounts.createdAt}::text`,
        updatedAt: sql<string>`${accounts.updatedAt}::text`,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(accounts)
      .leftJoin(users, eq(accounts.createdBy, users.id))
      .orderBy(desc(accounts.createdAt));

    const result = includeInactive
      ? await query
      : await query.where(eq(accounts.isActive, true));

    return result.map((account) => ({
      ...account,
      createdAt: formatTimestampColombo(account.createdAt),
      updatedAt: formatTimestampColombo(account.updatedAt),
    })) as AccountWithCreator[];
  }

  async getAccountById(id: number): Promise<AccountWithCreator | null> {
    const result = await db
      .select({
        id: accounts.id,
        name: accounts.name,
        type: accounts.type,
        balance: accounts.balance,
        currency: accounts.currency,
        color: accounts.color,
        icon: accounts.icon,
        isActive: accounts.isActive,
        notes: accounts.notes,
        createdBy: accounts.createdBy,
        createdAt: sql<string>`${accounts.createdAt}::text`,
        updatedAt: sql<string>`${accounts.updatedAt}::text`,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(accounts)
      .leftJoin(users, eq(accounts.createdBy, users.id))
      .where(eq(accounts.id, id))
      .limit(1);

    if (!result[0]) return null;

    return {
      ...result[0],
      createdAt: formatTimestampColombo(result[0].createdAt),
      updatedAt: formatTimestampColombo(result[0].updatedAt),
    } as AccountWithCreator;
  }

  async createAccount(
    accountData: CreateAccountData
  ): Promise<AccountWithCreator> {
    const now = getColomboTimestamp();

    const [newAccount] = await db
      .insert(accounts)
      .values({
        name: accountData.name,
        type: accountData.type,
        balance: (accountData.balance || 0).toFixed(2),
        currency: accountData.currency || "LKR",
        color: accountData.color,
        icon: accountData.icon,
        notes: accountData.notes,
        createdBy: accountData.createdBy,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    const accountWithCreator = await this.getAccountById(newAccount.id);
    return accountWithCreator!;
  }

  async updateAccount(
    id: number,
    updates: UpdateAccountData
  ): Promise<AccountWithCreator> {
    const updateData: any = {};

    if (updates.name) updateData.name = updates.name;
    if (updates.type) updateData.type = updates.type;
    if (updates.balance !== undefined)
      updateData.balance = updates.balance.toString();
    if (updates.currency) updateData.currency = updates.currency;
    if (updates.color !== undefined) updateData.color = updates.color;
    if (updates.icon !== undefined) updateData.icon = updates.icon;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;
    if (updates.notes !== undefined) updateData.notes = updates.notes;

    updateData.updatedAt = getColomboTimestamp();

    await db.update(accounts).set(updateData).where(eq(accounts.id, id));

    const updatedAccount = await this.getAccountById(id);
    return updatedAccount!;
  }

  async deleteAccount(id: number): Promise<void> {
    await db.delete(accounts).where(eq(accounts.id, id));
  }
}

export const accountService = new AccountService();
