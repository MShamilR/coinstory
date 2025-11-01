import { Request, Response } from "express";
import { categoryService } from "../services/category.service";
import { apiResponse } from "../utils/api-response";

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

const validateTransactionType = (type: string): boolean => {
  return ["INCOME", "EXPENSE"].includes(type);
};

class CategoryController {
  async getCategories(req: AuthenticatedRequest, res: Response) {
    try {
      const { type } = req.query as {
        type?: string;
      };

      if (type && !validateTransactionType(type)) {
        return apiResponse.badRequest(res, "Invalid transaction type");
      }

      const categories = await categoryService.getCategories(
        type as "INCOME" | "EXPENSE" | undefined
      );

      return apiResponse.success(
        res,
        categories,
        "Categories fetched successfully"
      );
    } catch (error) {
      console.error("Error fetching categories:", error);
      return apiResponse.error(res, "Failed to fetch categories");
    }
  }

  async getCategoryById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const categoryId = parseInt(id);

      if (isNaN(categoryId)) {
        return apiResponse.badRequest(res, "Invalid category ID");
      }

      const category = await categoryService.getCategoryById(categoryId);

      if (!category) {
        return apiResponse.notFound(res, "Category not found");
      }

      return apiResponse.success(res, category, "Category fetched successfully");
    } catch (error) {
      console.error("Error fetching category:", error);
      return apiResponse.error(res, "Failed to fetch category");
    }
  }

  async createCategory(req: AuthenticatedRequest, res: Response) {
    try {
      const { name, type, color, icon } = req.body;
      const createdBy = req.user?.id;

      if (!name || !type) {
        return apiResponse.badRequest(
          res,
          "Missing required fields: name, type"
        );
      }

      if (!validateTransactionType(type)) {
        return apiResponse.badRequest(res, "Invalid transaction type");
      }

      const categoryData = {
        name,
        type,
        color,
        icon,
        createdBy,
      };

      const newCategory = await categoryService.createCategory(categoryData);

      return apiResponse.created(
        res,
        newCategory,
        "Category created successfully"
      );
    } catch (error) {
      console.error("Error creating category:", error);
      return apiResponse.error(res, "Failed to create category");
    }
  }

  async updateCategory(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, type, color, icon } = req.body;
      const categoryId = parseInt(id);

      if (isNaN(categoryId)) {
        return apiResponse.badRequest(res, "Invalid category ID");
      }

      const existingCategory = await categoryService.getCategoryById(categoryId);
      if (!existingCategory) {
        return apiResponse.notFound(res, "Category not found");
      }

      const updates: any = {};

      if (name !== undefined) updates.name = name;
      if (type !== undefined) {
        if (!validateTransactionType(type)) {
          return apiResponse.badRequest(res, "Invalid transaction type");
        }
        updates.type = type;
      }
      if (color !== undefined) updates.color = color;
      if (icon !== undefined) updates.icon = icon;

      const updatedCategory = await categoryService.updateCategory(
        categoryId,
        updates
      );

      return apiResponse.success(
        res,
        updatedCategory,
        "Category updated successfully"
      );
    } catch (error) {
      console.error("Error updating category:", error);
      return apiResponse.error(res, "Failed to update category");
    }
  }

  async deleteCategory(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const categoryId = parseInt(id);

      if (isNaN(categoryId)) {
        return apiResponse.badRequest(res, "Invalid category ID");
      }

      const existingCategory = await categoryService.getCategoryById(categoryId);
      if (!existingCategory) {
        return apiResponse.notFound(res, "Category not found");
      }

      // Don't allow deleting default categories
      if (existingCategory.isDefault) {
        return apiResponse.badRequest(
          res,
          "Cannot delete default category"
        );
      }

      await categoryService.deleteCategory(categoryId);

      return apiResponse.success(
        res,
        { id: categoryId },
        "Category deleted successfully"
      );
    } catch (error) {
      console.error("Error deleting category:", error);
      return apiResponse.error(res, "Failed to delete category");
    }
  }
}

export const categoryController = new CategoryController();
