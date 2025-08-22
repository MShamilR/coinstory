import { Request, Response } from "express";
import { dashboardService } from "../services/dashboard.service";
import { apiResponse } from "../utils/api-response";

// Simple validation functions
const validateDateFormat = (date: string): boolean => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
};

const validateDateRange = (startDate: string, endDate: string): { isValid: boolean; error?: string } => {
  if (!validateDateFormat(startDate)) {
    return { isValid: false, error: "Invalid startDate format. Use YYYY-MM-DD" };
  }
  if (!validateDateFormat(endDate)) {
    return { isValid: false, error: "Invalid endDate format. Use YYYY-MM-DD" };
  }
  return { isValid: true };
};

class DashboardController {
  async getStats(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query as { startDate: string; endDate: string };
      
      if (!startDate || !endDate) {
        return apiResponse.badRequest(res, "startDate and endDate are required");
      }

      const validation = validateDateRange(startDate, endDate);
      if (!validation.isValid) {
        return apiResponse.badRequest(res, validation.error!);
      }
      
      const stats = await dashboardService.getStats(startDate, endDate);
      
      return apiResponse.success(res, stats, "Dashboard stats fetched successfully");
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      return apiResponse.error(res, "Failed to fetch dashboard stats");
    }
  }

  async getDeliveryPartnerBreakdown(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query as { startDate: string; endDate: string };
      
      if (!startDate || !endDate) {
        return apiResponse.badRequest(res, "startDate and endDate are required");
      }

      const validation = validateDateRange(startDate, endDate);
      if (!validation.isValid) {
        return apiResponse.badRequest(res, validation.error!);
      }
      
      const breakdown = await dashboardService.getDeliveryPartnerBreakdown(startDate, endDate);
      
      return apiResponse.success(res, breakdown, "Delivery partner breakdown fetched successfully");
    } catch (error) {
      console.error("Error fetching delivery partner breakdown:", error);
      return apiResponse.error(res, "Failed to fetch delivery partner breakdown");
    }
  }

  async getPlatformBreakdown(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query as { startDate: string; endDate: string };
      
      if (!startDate || !endDate) {
        return apiResponse.badRequest(res, "startDate and endDate are required");
      }

      const validation = validateDateRange(startDate, endDate);
      if (!validation.isValid) {
        return apiResponse.badRequest(res, validation.error!);
      }
      
      const breakdown = await dashboardService.getPlatformBreakdown(startDate, endDate);
      
      return apiResponse.success(res, breakdown, "Platform breakdown fetched successfully");
    } catch (error) {
      console.error("Error fetching platform breakdown:", error);
      return apiResponse.error(res, "Failed to fetch platform breakdown");
    }
  }

  async getDailyTrends(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query as { startDate: string; endDate: string };
      
      if (!startDate || !endDate) {
        return apiResponse.badRequest(res, "startDate and endDate are required");
      }

      const validation = validateDateRange(startDate, endDate);
      if (!validation.isValid) {
        return apiResponse.badRequest(res, validation.error!);
      }
      
      const trends = await dashboardService.getDailyTrends(startDate, endDate);
      
      return apiResponse.success(res, trends, "Daily trends fetched successfully");
    } catch (error) {
      console.error("Error fetching daily trends:", error);
      return apiResponse.error(res, "Failed to fetch daily trends");
    }
  }

  async getRecentOrders(req: Request, res: Response) {
    try {
      const { limit } = req.query as { limit?: string };
      const parsedLimit = limit ? parseInt(limit) : 5;
      
      if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
        return apiResponse.badRequest(res, "limit must be a number between 1 and 50");
      }
      
      const orders = await dashboardService.getRecentOrders(parsedLimit);
      
      return apiResponse.success(res, orders, "Recent orders fetched successfully");
    } catch (error) {
      console.error("Error fetching recent orders:", error);
      return apiResponse.error(res, "Failed to fetch recent orders");
    }
  }
}

export const dashboardController = new DashboardController();