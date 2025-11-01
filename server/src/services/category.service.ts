import { db } from "../db/setup";
import { categories } from "../db/schema/categories";
import { users } from "../db/schema/users";
import { sql, eq, desc } from "drizzle-orm";
import { getColomboTimestamp, formatTimestampColombo } from "../utils/timezone";

export type CreateCategoryData = {
  name: string;
  type: "INCOME" | "EXPENSE";
  color?: string;
  icon?: string;
  createdBy?: number;
};

export type UpdateCategoryData = {
  name?: string;
  type?: "INCOME" | "EXPENSE";
  color?: string;
  icon?: string;
};

export type CategoryWithCreator = {
  id: number;
  name: string;
  type: string;
  color?: string;
  icon?: string;
  isDefault: boolean;
  createdBy?: number;
  createdAt: string;
  creator?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
};

class CategoryService {
  async getCategories(
    type?: "INCOME" | "EXPENSE"
  ): Promise<CategoryWithCreator[]> {
    const query = db
      .select({
        id: categories.id,
        name: categories.name,
        type: categories.type,
        color: categories.color,
        icon: categories.icon,
        isDefault: categories.isDefault,
        createdBy: categories.createdBy,
        createdAt: sql<string>`${categories.createdAt}::text`,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(categories)
      .leftJoin(users, eq(categories.createdBy, users.id))
      .orderBy(desc(categories.isDefault), desc(categories.createdAt));

    const result = type
      ? await query.where(eq(categories.type, type))
      : await query;

    return result.map((category) => ({
      ...category,
      createdAt: formatTimestampColombo(category.createdAt),
    })) as CategoryWithCreator[];
  }

  async getCategoryById(id: number): Promise<CategoryWithCreator | null> {
    const result = await db
      .select({
        id: categories.id,
        name: categories.name,
        type: categories.type,
        color: categories.color,
        icon: categories.icon,
        isDefault: categories.isDefault,
        createdBy: categories.createdBy,
        createdAt: sql<string>`${categories.createdAt}::text`,
        creator: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          email: users.email,
        },
      })
      .from(categories)
      .leftJoin(users, eq(categories.createdBy, users.id))
      .where(eq(categories.id, id))
      .limit(1);

    if (!result[0]) return null;

    return {
      ...result[0],
      createdAt: formatTimestampColombo(result[0].createdAt),
    } as CategoryWithCreator;
  }

  async createCategory(
    categoryData: CreateCategoryData
  ): Promise<CategoryWithCreator> {
    const now = getColomboTimestamp();

    const [newCategory] = await db
      .insert(categories)
      .values({
        name: categoryData.name,
        type: categoryData.type,
        color: categoryData.color,
        icon: categoryData.icon,
        isDefault: false,
        createdBy: categoryData.createdBy,
        createdAt: now,
      })
      .returning();

    const categoryWithCreator = await this.getCategoryById(newCategory.id);
    return categoryWithCreator!;
  }

  async updateCategory(
    id: number,
    updates: UpdateCategoryData
  ): Promise<CategoryWithCreator> {
    const updateData: any = {};

    if (updates.name) updateData.name = updates.name;
    if (updates.type) updateData.type = updates.type;
    if (updates.color !== undefined) updateData.color = updates.color;
    if (updates.icon !== undefined) updateData.icon = updates.icon;

    await db.update(categories).set(updateData).where(eq(categories.id, id));

    const updatedCategory = await this.getCategoryById(id);
    return updatedCategory!;
  }

  async deleteCategory(id: number): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }
}

export const categoryService = new CategoryService();
