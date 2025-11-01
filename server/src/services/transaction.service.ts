import { db } from "../db/setup";
import { transactions } from "../db/schema/transactions";
import { categories } from "../db/schema/categories";
import { accounts } from "../db/schema/accounts";
import { users } from "../db/schema/users";
import { sql, and, or, ilike, gte, lte, eq, desc, inArray } from "drizzle-orm";
import {
  parseDateAsColombo,
  getEndOfDayColombo,
  getColomboTimestamp,
  formatDateColombo,
  formatTimestampColombo,
} from "../utils/timezone";

export type TransactionFilters = {
  search?: string;
  type?: "INCOME" | "EXPENSE";
  categoryId?: number;
  accountId?: number;
  startDate?: string;
  endDate?: string;
};

export type CreateTransactionData = {
  type: "INCOME" | "EXPENSE";
  amount: number;
  date: string;
  categoryId: number;
  accountId: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
  createdBy: number;
};

export type UpdateTransactionData = {
  type?: "INCOME" | "EXPENSE";
  amount?: number;
  date?: string;
  categoryId?: number;
  accountId?: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
};

export type TransactionWithDetails = {
  id: number;
  type: string;
  amount: string;
  date: string;
  categoryId: number;
  accountId: number;
  description?: string;
  notes?: string;
  attachmentUrl?: string;
  tags?: string[];
  customFields?: Record<string, any>;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  category: {
    id: number;
    name: string;
    type: string;
    color?: string;
    icon?: string;
  };
  account: {
    id: number;
    name: string;
    type: string;
    currency: string;
  };
  creator: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
};

export type TransactionsListResult = {
  transactions: TransactionWithDetails[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

class TransactionService {
  async getTransactions(
    page: number,
    limit: number,
    filters: TransactionFilters
  ): Promise<TransactionsListResult> {
    const offset = (page - 1) * limit;

    let whereConditions: any[] = [];

    if (filters.search) {
      whereConditions.push(
        or(
          ilike(transactions.description, `%${filters.search}%`),
          ilike(transactions.notes, `%${filters.search}%`)
        )
      );
    }

    if (filters.type) {
      whereConditions.push(eq(transactions.type, filters.type));
    }

    if (filters.categoryId) {
      whereConditions.push(eq(transactions.categoryId, filters.categoryId));
    }

    if (filters.accountId) {
      whereConditions.push(eq(transactions.accountId, filters.accountId));
    }

    if (filters.startDate) {
      whereConditions.push(
        gte(transactions.date, parseDateAsColombo(filters.startDate))
      );
    }

    if (filters.endDate) {
      whereConditions.push(
        lte(transactions.date, getEndOfDayColombo(filters.endDate))
      );
    }

    const whereClause =
      whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [transactionsResult, totalResult] = await Promise.all([
      db
        .select({
          id: transactions.id,
          type: transactions.type,
          amount: transactions.amount,
          date: sql<string>`${transactions.date}::text`,
          categoryId: transactions.categoryId,
          accountId: transactions.accountId,
          description: transactions.description,
          notes: transactions.notes,
          attachmentUrl: transactions.attachmentUrl,
          tags: transactions.tags,
          customFields: transactions.customFields,
          createdBy: transactions.createdBy,
          createdAt: sql<string>`${transactions.createdAt}::text`,
          updatedAt: sql<string>`${transactions.updatedAt}::text`,
          category: {
            id: categories.id,
            name: categories.name,
            type: categories.type,
            color: categories.color,
            icon: categories.icon,
          },
          account: {
            id: accounts.id,
            name: accounts.name,
            type: accounts.type,
            currency: accounts.currency,
          },
          creator: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            email: users.email,
          },
        })
        .from(transactions)
        .leftJoin(categories, eq(transactions.categoryId, categories.id))
        .leftJoin(accounts, eq(transactions.accountId, accounts.id))
        .leftJoin(users, eq(transactions.createdBy, users.id))
        .where(whereClause)
        .orderBy(desc(transactions.date))
        .limit(limit)
        .offset(offset),

      db
        .select({ count: sql<number>`count(*)` })
        .from(transactions)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;
    const totalPages = Math.ceil(total / limit);

    const formattedTransactions = transactionsResult.map((transaction) => ({
      ...transaction,
      date: formatDateColombo(new Date(transaction.date)),
      createdAt: formatTimestampColombo(transaction.createdAt),
      updatedAt: formatTimestampColombo(transaction.updatedAt),
    }));

    return {
      transactions: formattedTransactions as TransactionWithDetails[],
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getTransactionById(id: number): Promise<TransactionWithDetails | null> {
    const result = await db
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amount,
        date: sql<string>`${transactions.date}::text`,
        categoryId: transactions.categoryId,
        accountId: transactions.accountId,
        description: transactions.description,
        notes: transactions.notes,
        attachmentUrl: transactions.attachmentUrl,
        tags: transactions.tags,
        customFields: transactions.customFields,
        createdBy: transactions.createdBy,
        createdAt: sql<string>`${transactions.createdAt}::text`,
        updatedAt: sql<string>`${transactions.updatedAt}::text`,
        category: {
          id: categories.id,
          name: categories.name,
          type: categories.type,
          color: categories.color,
          icon: categories.icon,
        },
        account: {
          id: accounts.id,
          name: accounts.name,
          type: accounts.type,
          currency: accounts.currency,
        },
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(transactions)
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .leftJoin(users, eq(transactions.createdBy, users.id))
      .where(eq(transactions.id, id))
      .limit(1);

    if (!result[0]) return null;

    return {
      ...result[0],
      date: formatDateColombo(new Date(result[0].date)),
      createdAt: formatTimestampColombo(result[0].createdAt),
      updatedAt: formatTimestampColombo(result[0].updatedAt),
    } as TransactionWithDetails;
  }

  async createTransaction(
    transactionData: CreateTransactionData
  ): Promise<TransactionWithDetails> {
    const now = getColomboTimestamp();

    const [newTransaction] = await db
      .insert(transactions)
      .values({
        type: transactionData.type,
        amount: transactionData.amount.toFixed(2),
        date: parseDateAsColombo(transactionData.date),
        categoryId: transactionData.categoryId,
        accountId: transactionData.accountId,
        description: transactionData.description,
        notes: transactionData.notes,
        attachmentUrl: transactionData.attachmentUrl,
        tags: transactionData.tags,
        customFields: transactionData.customFields,
        createdBy: transactionData.createdBy,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    // Update account balance
    const account = await db
      .select()
      .from(accounts)
      .where(eq(accounts.id, transactionData.accountId))
      .limit(1);

    if (account[0]) {
      const currentBalance = parseFloat(account[0].balance);
      const newBalance =
        transactionData.type === "INCOME"
          ? currentBalance + transactionData.amount
          : currentBalance - transactionData.amount;

      await db
        .update(accounts)
        .set({ balance: newBalance.toFixed(2), updatedAt: now })
        .where(eq(accounts.id, transactionData.accountId));
    }

    const transactionWithDetails = await this.getTransactionById(
      newTransaction.id
    );
    return transactionWithDetails!;
  }

  async updateTransaction(
    id: number,
    updates: UpdateTransactionData
  ): Promise<TransactionWithDetails> {
    // Get the old transaction to revert balance changes
    const oldTransaction = await this.getTransactionById(id);
    if (!oldTransaction) {
      throw new Error("Transaction not found");
    }

    const updateData: any = {};
    const now = getColomboTimestamp();

    if (updates.type) updateData.type = updates.type;
    if (updates.amount !== undefined)
      updateData.amount = updates.amount.toString();
    if (updates.date) updateData.date = parseDateAsColombo(updates.date);
    if (updates.categoryId) updateData.categoryId = updates.categoryId;
    if (updates.accountId) updateData.accountId = updates.accountId;
    if (updates.description !== undefined)
      updateData.description = updates.description;
    if (updates.notes !== undefined) updateData.notes = updates.notes;
    if (updates.attachmentUrl !== undefined)
      updateData.attachmentUrl = updates.attachmentUrl;
    if (updates.tags !== undefined) updateData.tags = updates.tags;
    if (updates.customFields !== undefined)
      updateData.customFields = updates.customFields;

    updateData.updatedAt = now;

    await db.update(transactions).set(updateData).where(eq(transactions.id, id));

    // Update account balances if amount, type, or account changed
    if (updates.amount !== undefined || updates.type || updates.accountId) {
      const oldAmount = parseFloat(oldTransaction.amount);
      const newAmount = updates.amount ?? oldAmount;
      const oldType = oldTransaction.type;
      const newType = updates.type ?? oldType;
      const oldAccountId = oldTransaction.accountId;
      const newAccountId = updates.accountId ?? oldAccountId;

      // Revert old transaction from old account
      const oldAccount = await db
        .select()
        .from(accounts)
        .where(eq(accounts.id, oldAccountId))
        .limit(1);

      if (oldAccount[0]) {
        const currentBalance = parseFloat(oldAccount[0].balance);
        const revertedBalance =
          oldType === "INCOME"
            ? currentBalance - oldAmount
            : currentBalance + oldAmount;

        await db
          .update(accounts)
          .set({ balance: revertedBalance.toFixed(2), updatedAt: now })
          .where(eq(accounts.id, oldAccountId));
      }

      // Apply new transaction to new account
      const newAccount = await db
        .select()
        .from(accounts)
        .where(eq(accounts.id, newAccountId))
        .limit(1);

      if (newAccount[0]) {
        const currentBalance =
          newAccountId === oldAccountId
            ? parseFloat(oldAccount[0].balance) -
              (oldType === "INCOME" ? oldAmount : -oldAmount)
            : parseFloat(newAccount[0].balance);
        const newBalance =
          newType === "INCOME"
            ? currentBalance + newAmount
            : currentBalance - newAmount;

        await db
          .update(accounts)
          .set({ balance: newBalance.toFixed(2), updatedAt: now })
          .where(eq(accounts.id, newAccountId));
      }
    }

    const updatedTransaction = await this.getTransactionById(id);
    return updatedTransaction!;
  }

  async deleteTransaction(id: number): Promise<void> {
    // Get transaction to revert balance
    const transaction = await this.getTransactionById(id);
    if (transaction) {
      const account = await db
        .select()
        .from(accounts)
        .where(eq(accounts.id, transaction.accountId))
        .limit(1);

      if (account[0]) {
        const currentBalance = parseFloat(account[0].balance);
        const newBalance =
          transaction.type === "INCOME"
            ? currentBalance - parseFloat(transaction.amount)
            : currentBalance + parseFloat(transaction.amount);

        await db
          .update(accounts)
          .set({
            balance: newBalance.toFixed(2),
            updatedAt: getColomboTimestamp(),
          })
          .where(eq(accounts.id, transaction.accountId));
      }
    }

    await db.delete(transactions).where(eq(transactions.id, id));
  }

  async bulkDeleteTransactions(ids: number[]): Promise<number> {
    // Get all transactions to revert balances
    const transactionsToDelete = await db
      .select()
      .from(transactions)
      .where(inArray(transactions.id, ids));

    // Group by account and calculate balance adjustments
    const balanceAdjustments = new Map<number, number>();

    for (const transaction of transactionsToDelete) {
      const accountId = transaction.accountId;
      const amount = parseFloat(transaction.amount);
      const adjustment =
        transaction.type === "INCOME" ? -amount : amount;

      balanceAdjustments.set(
        accountId,
        (balanceAdjustments.get(accountId) || 0) + adjustment
      );
    }

    // Update all affected accounts
    const now = getColomboTimestamp();
    for (const [accountId, adjustment] of balanceAdjustments.entries()) {
      const account = await db
        .select()
        .from(accounts)
        .where(eq(accounts.id, accountId))
        .limit(1);

      if (account[0]) {
        const currentBalance = parseFloat(account[0].balance);
        const newBalance = currentBalance + adjustment;

        await db
          .update(accounts)
          .set({ balance: newBalance.toFixed(2), updatedAt: now })
          .where(eq(accounts.id, accountId));
      }
    }

    const result = await db
      .delete(transactions)
      .where(inArray(transactions.id, ids));
    return result.rowCount || 0;
  }
}

export const transactionService = new TransactionService();
