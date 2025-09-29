import { db } from "../db/setup";
import { costs, costCategories } from "../db/schema/costs";
import { users } from "../db/schema/users";
import { orders } from "../db/schema/orders";
import { sql, and, or, ilike, gte, lte, eq, desc, inArray } from "drizzle-orm";

export type CostFilters = {
  search?: string;
  category?: (typeof costCategories)[number];
  startDate?: string;
  endDate?: string;
  orderId?: number;
};

export type CreateCostData = {
  date: string;
  category: (typeof costCategories)[number];
  amount: number;
  description: string;
  orderId?: number;
  createdBy: number;
};

export type UpdateCostData = {
  date?: string;
  category?: (typeof costCategories)[number];
  amount?: number;
  description?: string;
  orderId?: number;
};

export type CostWithCreator = {
  id: number;
  date: string;
  category: string;
  amount: string;
  description: string;
  orderId?: number;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  order?: {
    id: number;
    orderNumber: string;
  };
};

export type CostsListResult = {
  costs: CostWithCreator[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

class CostService {
  async getCosts(
    page: number,
    limit: number,
    filters: CostFilters
  ): Promise<CostsListResult> {
    const offset = (page - 1) * limit;

    let whereConditions: any[] = [];

    if (filters.search) {
      whereConditions.push(
        or(
          ilike(costs.description, `%${filters.search}%`),
          ilike(sql`${costs.category}::text`, `%${filters.search}%`)
        )
      );
    }

    if (filters.category) {
      whereConditions.push(eq(costs.category, filters.category));
    }

    if (filters.startDate) {
      whereConditions.push(gte(costs.date, new Date(filters.startDate)));
    }

    if (filters.endDate) {
      whereConditions.push(lte(costs.date, new Date(filters.endDate)));
    }

    if (filters.orderId) {
      whereConditions.push(eq(costs.orderId, filters.orderId));
    }

    const whereClause =
      whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [costsResult, totalResult] = await Promise.all([
      db
        .select({
          id: costs.id,
          date: sql<string>`${costs.date}::text`,
          category: costs.category,
          amount: costs.amount,
          description: costs.description,
          orderId: costs.orderId,
          createdBy: costs.createdBy,
          createdAt: sql<string>`${costs.createdAt}::text`,
          updatedAt: sql<string>`${costs.updatedAt}::text`,
          creator: {
            id: users.id,
            firstName: users.firstName,
            lastName: users.lastName,
            email: users.email,
          },
          order: {
            id: orders.id,
            orderNumber: orders.orderNumber,
          },
        })
        .from(costs)
        .leftJoin(users, eq(costs.createdBy, users.id))
        .leftJoin(orders, eq(costs.orderId, orders.id))
        .where(whereClause)
        .orderBy(desc(costs.createdAt))
        .limit(limit)
        .offset(offset),

      db
        .select({ count: sql<number>`count(*)` })
        .from(costs)
        .where(whereClause),
    ]);

    const total = totalResult[0]?.count || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      costs: costsResult as CostWithCreator[],
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async getCostById(id: number): Promise<CostWithCreator | null> {
    const result = await db
      .select({
        id: costs.id,
        date: sql<string>`${costs.date}::text`,
        category: costs.category,
        amount: costs.amount,
        description: costs.description,
        orderId: costs.orderId,
        createdBy: costs.createdBy,
        createdAt: sql<string>`${costs.createdAt}::text`,
        updatedAt: sql<string>`${costs.updatedAt}::text`,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
        order: {
          id: orders.id,
          orderNumber: orders.orderNumber,
        },
      })
      .from(costs)
      .leftJoin(users, eq(costs.createdBy, users.id))
      .leftJoin(orders, eq(costs.orderId, orders.id))
      .where(eq(costs.id, id))
      .limit(1);

    return (result[0] as CostWithCreator) || null;
  }

  async createCost(costData: CreateCostData): Promise<CostWithCreator> {
    const [newCost] = await db
      .insert(costs)
      .values({
        date: new Date(costData.date),
        category: costData.category,
        amount: costData.amount.toFixed(2),
        description: costData.description,
        orderId: costData.orderId,
        createdBy: costData.createdBy,
      })
      .returning();

    const costWithCreator = await this.getCostById(newCost.id);
    return costWithCreator!;
  }

  async updateCost(
    id: number,
    updates: UpdateCostData
  ): Promise<CostWithCreator> {
    const updateData: any = {};

    if (updates.date) {
      updateData.date = new Date(updates.date);
    }
    if (updates.category) {
      updateData.category = updates.category;
    }
    if (updates.amount !== undefined) {
      updateData.amount = updates.amount.toString();
    }
    if (updates.description) {
      updateData.description = updates.description;
    }
    if (updates.orderId !== undefined) {
      updateData.orderId = updates.orderId;
    }

    updateData.updatedAt = new Date();

    await db.update(costs).set(updateData).where(eq(costs.id, id));

    const updatedCost = await this.getCostById(id);
    return updatedCost!;
  }

  async deleteCost(id: number): Promise<void> {
    await db.delete(costs).where(eq(costs.id, id));
  }

  async bulkDeleteCosts(ids: number[]): Promise<number> {
    const result = await db.delete(costs).where(inArray(costs.id, ids));
    return result.rowCount || 0;
  }

  async getCostStats(startDate?: string, endDate?: string) {
    let whereConditions: any[] = [];

    if (startDate) {
      whereConditions.push(gte(costs.date, new Date(startDate)));
    }

    if (endDate) {
      whereConditions.push(lte(costs.date, new Date(endDate)));
    }

    const whereClause =
      whereConditions.length > 0 ? and(...whereConditions) : undefined;

    const [totalStats, categoryStats] = await Promise.all([
      db
        .select({
          totalAmount: sql<number>`coalesce(sum(${costs.amount}), 0)::numeric`,
          totalCosts: sql<number>`count(*)`,
        })
        .from(costs)
        .where(whereClause),

      db
        .select({
          category: costs.category,
          amount: sql<number>`coalesce(sum(${costs.amount}), 0)::numeric`,
          count: sql<number>`count(*)`,
        })
        .from(costs)
        .where(whereClause)
        .groupBy(costs.category),
    ]);

    return {
      total: totalStats[0] || { totalAmount: 0, totalCosts: 0 },
      byCategory: categoryStats,
    };
  }
}

export const costService = new CostService();
