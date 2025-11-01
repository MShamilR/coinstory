import { db } from "../db/setup";
import { transactions } from "../db/schema/transactions";
import { accounts } from "../db/schema/accounts";
import { categories } from "../db/schema/categories";
import { sql, gte, lte, desc, and, eq } from "drizzle-orm";
import {
  parseDateAsColombo,
  getEndOfDayColombo,
  formatDateColombo,
} from "../utils/timezone";

export type DashboardStats = {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  totalTransactions: number;
  accountsBalance: number;
  dailyIncome: number;
  dailyExpense: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyNet: number;
};

export type CategoryBreakdown = {
  categoryId: number;
  categoryName: string;
  type: string;
  amount: number;
  transactions: number;
  color?: string;
  icon?: string;
};

export type AccountBreakdown = {
  accountId: number;
  accountName: string;
  accountType: string;
  balance: number;
  currency: string;
  income: number;
  expense: number;
};

export type DailyTrend = {
  date: string;
  day: string;
  income: number;
  expense: number;
  net: number;
};

class DashboardService {
  async getStats(startDate: string, endDate: string): Promise<DashboardStats> {
    console.log("[getStats] Pre-parsed dates:", { startDate, endDate });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log("[getStats] Post-parsed dates:", {
      startDateColombo,
      endDateColombo,
    });

    // Get income/expense breakdown for the month
    const monthlyStats = await db
      .select({
        type: transactions.type,
        total: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
        count: sql<number>`count(*)`,
      })
      .from(transactions)
      .where(
        and(
          gte(transactions.date, startDateColombo),
          lte(transactions.date, endDateColombo)
        )
      )
      .groupBy(transactions.type);

    let monthlyIncome = 0;
    let monthlyExpense = 0;
    let totalTransactions = 0;

    monthlyStats.forEach((stat) => {
      const amount = Number(stat.total);
      const count = Number(stat.count);
      totalTransactions += count;

      if (stat.type === "INCOME") {
        monthlyIncome = amount;
      } else if (stat.type === "EXPENSE") {
        monthlyExpense = amount;
      }
    });

    const monthlyNet = monthlyIncome - monthlyExpense;

    // Get today's income/expense (in Colombo timezone)
    const today = formatDateColombo(new Date());
    const todayStart = parseDateAsColombo(today);
    const todayEnd = getEndOfDayColombo(today);

    const dailyStats = await db
      .select({
        type: transactions.type,
        total: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .where(
        and(gte(transactions.date, todayStart), lte(transactions.date, todayEnd))
      )
      .groupBy(transactions.type);

    let dailyIncome = 0;
    let dailyExpense = 0;

    dailyStats.forEach((stat) => {
      const amount = Number(stat.total);
      if (stat.type === "INCOME") {
        dailyIncome = amount;
      } else if (stat.type === "EXPENSE") {
        dailyExpense = amount;
      }
    });

    // Get total balances from all active accounts
    const accountBalances = await db
      .select({
        balance: sql<number>`coalesce(sum(${accounts.balance}), 0)`,
      })
      .from(accounts)
      .where(eq(accounts.isActive, true));

    const accountsBalance = Number(accountBalances[0]?.balance || 0);

    // Get all-time totals
    const allTimeStats = await db
      .select({
        type: transactions.type,
        total: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .groupBy(transactions.type);

    let totalIncome = 0;
    let totalExpense = 0;

    allTimeStats.forEach((stat) => {
      const amount = Number(stat.total);
      if (stat.type === "INCOME") {
        totalIncome = amount;
      } else if (stat.type === "EXPENSE") {
        totalExpense = amount;
      }
    });

    const netBalance = totalIncome - totalExpense;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      totalTransactions,
      accountsBalance,
      dailyIncome,
      dailyExpense,
      monthlyIncome,
      monthlyExpense,
      monthlyNet,
    };
  }

  async getCategoryBreakdown(
    startDate: string,
    endDate: string
  ): Promise<CategoryBreakdown[]> {
    console.log("[getCategoryBreakdown] Pre-parsed dates:", {
      startDate,
      endDate,
    });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log("[getCategoryBreakdown] Post-parsed dates:", {
      startDateColombo,
      endDateColombo,
    });

    const breakdown = await db
      .select({
        categoryId: categories.id,
        categoryName: categories.name,
        type: categories.type,
        color: categories.color,
        icon: categories.icon,
        amount: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
        transactions: sql<number>`count(*)`,
      })
      .from(transactions)
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .where(
        and(
          gte(transactions.date, startDateColombo),
          lte(transactions.date, endDateColombo)
        )
      )
      .groupBy(
        categories.id,
        categories.name,
        categories.type,
        categories.color,
        categories.icon
      )
      .orderBy(desc(sql`sum(${transactions.amount})`));

    return breakdown.map((item) => ({
      categoryId: item.categoryId,
      categoryName: item.categoryName || "Unknown",
      type: item.type || "EXPENSE",
      amount: Number(item.amount),
      transactions: Number(item.transactions),
      color: item.color || undefined,
      icon: item.icon || undefined,
    }));
  }

  async getAccountBreakdown(
    startDate: string,
    endDate: string
  ): Promise<AccountBreakdown[]> {
    console.log("[getAccountBreakdown] Pre-parsed dates:", {
      startDate,
      endDate,
    });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log("[getAccountBreakdown] Post-parsed dates:", {
      startDateColombo,
      endDateColombo,
    });

    // Get current balances for all active accounts
    const accountsList = await db
      .select({
        id: accounts.id,
        name: accounts.name,
        type: accounts.type,
        balance: accounts.balance,
        currency: accounts.currency,
      })
      .from(accounts)
      .where(eq(accounts.isActive, true));

    // Get transaction totals per account for the date range
    const transactionTotals = await db
      .select({
        accountId: transactions.accountId,
        type: transactions.type,
        total: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .where(
        and(
          gte(transactions.date, startDateColombo),
          lte(transactions.date, endDateColombo)
        )
      )
      .groupBy(transactions.accountId, transactions.type);

    // Combine the data
    const breakdown: AccountBreakdown[] = accountsList.map((account) => {
      const accountTransactions = transactionTotals.filter(
        (t) => t.accountId === account.id
      );

      const income = Number(
        accountTransactions.find((t) => t.type === "INCOME")?.total || 0
      );
      const expense = Number(
        accountTransactions.find((t) => t.type === "EXPENSE")?.total || 0
      );

      return {
        accountId: account.id,
        accountName: account.name,
        accountType: account.type,
        balance: Number(account.balance),
        currency: account.currency,
        income,
        expense,
      };
    });

    return breakdown;
  }

  async getDailyTrends(
    startDate: string,
    endDate: string
  ): Promise<DailyTrend[]> {
    console.log("[getDailyTrends] Pre-parsed dates:", { startDate, endDate });
    const startDateColombo = parseDateAsColombo(startDate);
    const endDateColombo = getEndOfDayColombo(endDate);
    console.log("[getDailyTrends] Post-parsed dates:", {
      startDateColombo,
      endDateColombo,
    });

    const trends = await db
      .select({
        date: sql<string>`date(${transactions.date} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Colombo')`,
        type: transactions.type,
        total: sql<number>`coalesce(sum(${transactions.amount}), 0)`,
      })
      .from(transactions)
      .where(
        and(
          gte(transactions.date, startDateColombo),
          lte(transactions.date, endDateColombo)
        )
      )
      .groupBy(
        sql`date(${transactions.date} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Colombo')`,
        transactions.type
      )
      .orderBy(
        sql`date(${transactions.date} AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Colombo')`
      );

    // Group by date
    const trendsByDate = new Map<
      string,
      { income: number; expense: number }
    >();

    trends.forEach((item) => {
      const existing = trendsByDate.get(item.date) || {
        income: 0,
        expense: 0,
      };

      if (item.type === "INCOME") {
        existing.income = Number(item.total);
      } else if (item.type === "EXPENSE") {
        existing.expense = Number(item.total);
      }

      trendsByDate.set(item.date, existing);
    });

    // Convert to array
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const result: DailyTrend[] = [];

    trendsByDate.forEach((value, dateStr) => {
      const date = new Date(dateStr);
      result.push({
        date: dateStr,
        day: dayNames[date.getDay()],
        income: value.income,
        expense: value.expense,
        net: value.income - value.expense,
      });
    });

    return result.sort((a, b) => a.date.localeCompare(b.date));
  }

  async getRecentTransactions(limit: number = 5) {
    const recentTransactions = await db
      .select({
        id: transactions.id,
        type: transactions.type,
        amount: transactions.amount,
        date: sql<string>`${transactions.date}::text`,
        description: transactions.description,
        categoryId: transactions.categoryId,
        categoryName: categories.name,
        accountId: transactions.accountId,
        accountName: accounts.name,
      })
      .from(transactions)
      .leftJoin(categories, eq(transactions.categoryId, categories.id))
      .leftJoin(accounts, eq(transactions.accountId, accounts.id))
      .orderBy(desc(transactions.date), desc(transactions.createdAt))
      .limit(limit);

    return recentTransactions.map((transaction) => ({
      ...transaction,
      amount: Number(transaction.amount || 0),
      date: formatDateColombo(new Date(transaction.date)),
    }));
  }
}

export const dashboardService = new DashboardService();
