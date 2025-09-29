import { Request, Response } from "express";
import { costService } from "../services/cost.service";
import { apiResponse } from "../utils/api-response";
import { costCategories } from "../db/schema/costs";

// Extend Request type to include user
interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

const validateDateFormat = (date: string): boolean => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
};

const validateCostCategory = (category: string): boolean => {
  return costCategories.includes(category as any);
};

const validatePaginationParams = (
  page: string,
  limit: string
): { page: number; limit: number; isValid: boolean; error?: string } => {
  const parsedPage = parseInt(page || "1");
  const parsedLimit = parseInt(limit || "10");

  if (isNaN(parsedPage) || parsedPage < 1) {
    return { page: 1, limit: 10, isValid: false, error: "Invalid page number" };
  }

  if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    return {
      page: parsedPage,
      limit: 10,
      isValid: false,
      error: "Limit must be between 1 and 100",
    };
  }

  return { page: parsedPage, limit: parsedLimit, isValid: true };
};

class CostsController {
  async getCosts(req: AuthenticatedRequest, res: Response) {
    try {
      const { page, limit, search, category, startDate, endDate, orderId } =
        req.query as {
          page?: string;
          limit?: string;
          search?: string;
          category?: string;
          startDate?: string;
          endDate?: string;
          orderId?: string;
        };

      const pagination = validatePaginationParams(page || "1", limit || "25");
      if (!pagination.isValid) {
        return apiResponse.badRequest(res, pagination.error!);
      }

      if (category && !validateCostCategory(category)) {
        return apiResponse.badRequest(res, "Invalid cost category");
      }

      if (startDate && !validateDateFormat(startDate)) {
        return apiResponse.badRequest(
          res,
          "Invalid startDate format. Use YYYY-MM-DD"
        );
      }

      if (endDate && !validateDateFormat(endDate)) {
        return apiResponse.badRequest(
          res,
          "Invalid endDate format. Use YYYY-MM-DD"
        );
      }

      const filters = {
        search: search || undefined,
        category: (category as (typeof costCategories)[number]) || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        orderId: orderId ? parseInt(orderId) : undefined,
      };

      const result = await costService.getCosts(
        pagination.page,
        pagination.limit,
        filters
      );

      return apiResponse.success(res, result, "Costs fetched successfully");
    } catch (error) {
      console.error("Error fetching costs:", error);
      return apiResponse.error(res, "Failed to fetch costs");
    }
  }

  async getCostById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const costId = parseInt(id);

      if (isNaN(costId)) {
        return apiResponse.badRequest(res, "Invalid cost ID");
      }

      const cost = await costService.getCostById(costId);

      if (!cost) {
        return apiResponse.notFound(res, "Cost not found");
      }

      return apiResponse.success(res, cost, "Cost fetched successfully");
    } catch (error) {
      console.error("Error fetching cost:", error);
      return apiResponse.error(res, "Failed to fetch cost");
    }
  }

  async createCost(req: AuthenticatedRequest, res: Response) {
    try {
      const { date, category, amount, description, orderId } = req.body;
      const createdBy = req.user?.id;

      if (!date || !category || !amount || !description || !createdBy) {
        return apiResponse.badRequest(
          res,
          "Missing required fields: date, category, amount, description"
        );
      }

      if (!validateDateFormat(date)) {
        return apiResponse.badRequest(
          res,
          "Invalid date format. Use YYYY-MM-DD"
        );
      }

      if (!validateCostCategory(category)) {
        return apiResponse.badRequest(res, "Invalid cost category");
      }

      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return apiResponse.badRequest(res, "Amount must be a positive number");
      }

      if (description.length > 500) {
        return apiResponse.badRequest(
          res,
          "Description must be 500 characters or less"
        );
      }

      const costData = {
        date,
        category,
        amount: parsedAmount,
        description,
        orderId: orderId ? parseInt(orderId) : undefined,
        createdBy,
      };

      const newCost = await costService.createCost(costData);

      return apiResponse.created(res, newCost, "Cost created successfully");
    } catch (error) {
      console.error("Error creating cost:", error);
      return apiResponse.error(res, "Failed to create cost");
    }
  }

  async updateCost(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { date, category, amount, description, orderId } = req.body;
      const costId = parseInt(id);

      if (isNaN(costId)) {
        return apiResponse.badRequest(res, "Invalid cost ID");
      }

      const existingCost = await costService.getCostById(costId);
      if (!existingCost) {
        return apiResponse.notFound(res, "Cost not found");
      }

      const updates: any = {};

      if (date !== undefined) {
        if (!validateDateFormat(date)) {
          return apiResponse.badRequest(
            res,
            "Invalid date format. Use YYYY-MM-DD"
          );
        }
        updates.date = date;
      }

      if (category !== undefined) {
        if (!validateCostCategory(category)) {
          return apiResponse.badRequest(res, "Invalid cost category");
        }
        updates.category = category;
      }

      if (amount !== undefined) {
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
          return apiResponse.badRequest(
            res,
            "Amount must be a positive number"
          );
        }
        updates.amount = parsedAmount;
      }

      if (description !== undefined) {
        if (description.length > 500) {
          return apiResponse.badRequest(
            res,
            "Description must be 500 characters or less"
          );
        }
        updates.description = description;
      }

      if (orderId !== undefined) {
        updates.orderId = orderId ? parseInt(orderId) : null;
      }

      const updatedCost = await costService.updateCost(costId, updates);

      return apiResponse.success(res, updatedCost, "Cost updated successfully");
    } catch (error) {
      console.error("Error updating cost:", error);
      return apiResponse.error(res, "Failed to update cost");
    }
  }

  async deleteCost(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const costId = parseInt(id);

      if (isNaN(costId)) {
        return apiResponse.badRequest(res, "Invalid cost ID");
      }

      const existingCost = await costService.getCostById(costId);
      if (!existingCost) {
        return apiResponse.notFound(res, "Cost not found");
      }

      await costService.deleteCost(costId);

      return apiResponse.success(
        res,
        { id: costId },
        "Cost deleted successfully"
      );
    } catch (error) {
      console.error("Error deleting cost:", error);
      return apiResponse.error(res, "Failed to delete cost");
    }
  }

  async bulkDeleteCosts(req: AuthenticatedRequest, res: Response) {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        return apiResponse.badRequest(res, "Invalid or empty cost IDs array");
      }

      const costIds = ids.map((id) => parseInt(id)).filter((id) => !isNaN(id));

      if (costIds.length === 0) {
        return apiResponse.badRequest(res, "No valid cost IDs provided");
      }

      const deletedCount = await costService.bulkDeleteCosts(costIds);

      return apiResponse.success(
        res,
        { deletedCount },
        `${deletedCount} costs deleted successfully`
      );
    } catch (error) {
      console.error("Error bulk deleting costs:", error);
      return apiResponse.error(res, "Failed to delete costs");
    }
  }

  async getCostStats(req: AuthenticatedRequest, res: Response) {
    try {
      const { startDate, endDate } = req.query as {
        startDate?: string;
        endDate?: string;
      };

      if (startDate && !validateDateFormat(startDate)) {
        return apiResponse.badRequest(
          res,
          "Invalid startDate format. Use YYYY-MM-DD"
        );
      }

      if (endDate && !validateDateFormat(endDate)) {
        return apiResponse.badRequest(
          res,
          "Invalid endDate format. Use YYYY-MM-DD"
        );
      }

      const stats = await costService.getCostStats(startDate, endDate);

      return apiResponse.success(res, stats, "Cost stats fetched successfully");
    } catch (error) {
      console.error("Error fetching cost stats:", error);
      return apiResponse.error(res, "Failed to fetch cost stats");
    }
  }

  async getCostCategories(req: AuthenticatedRequest, res: Response) {
    try {
      return apiResponse.success(
        res,
        costCategories,
        "Cost categories fetched successfully"
      );
    } catch (error) {
      console.error("Error fetching cost categories:", error);
      return apiResponse.error(res, "Failed to fetch cost categories");
    }
  }
}

export const costsController = new CostsController();
