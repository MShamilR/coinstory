"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardController = void 0;
const dashboard_service_1 = require("../services/dashboard.service");
const api_response_1 = require("../utils/api-response");
// Simple validation functions
const validateDateFormat = (date) => {
    return /^\d{4}-\d{2}-\d{2}$/.test(date);
};
const validateDateRange = (startDate, endDate) => {
    if (!validateDateFormat(startDate)) {
        return { isValid: false, error: "Invalid startDate format. Use YYYY-MM-DD" };
    }
    if (!validateDateFormat(endDate)) {
        return { isValid: false, error: "Invalid endDate format. Use YYYY-MM-DD" };
    }
    return { isValid: true };
};
class DashboardController {
    getStats(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { startDate, endDate } = req.query;
                if (!startDate || !endDate) {
                    return api_response_1.apiResponse.badRequest(res, "startDate and endDate are required");
                }
                const validation = validateDateRange(startDate, endDate);
                if (!validation.isValid) {
                    return api_response_1.apiResponse.badRequest(res, validation.error);
                }
                const stats = yield dashboard_service_1.dashboardService.getStats(startDate, endDate);
                return api_response_1.apiResponse.success(res, stats, "Dashboard stats fetched successfully");
            }
            catch (error) {
                console.error("Error fetching dashboard stats:", error);
                return api_response_1.apiResponse.error(res, "Failed to fetch dashboard stats");
            }
        });
    }
    getDeliveryPartnerBreakdown(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { startDate, endDate } = req.query;
                if (!startDate || !endDate) {
                    return api_response_1.apiResponse.badRequest(res, "startDate and endDate are required");
                }
                const validation = validateDateRange(startDate, endDate);
                if (!validation.isValid) {
                    return api_response_1.apiResponse.badRequest(res, validation.error);
                }
                const breakdown = yield dashboard_service_1.dashboardService.getDeliveryPartnerBreakdown(startDate, endDate);
                return api_response_1.apiResponse.success(res, breakdown, "Delivery partner breakdown fetched successfully");
            }
            catch (error) {
                console.error("Error fetching delivery partner breakdown:", error);
                return api_response_1.apiResponse.error(res, "Failed to fetch delivery partner breakdown");
            }
        });
    }
    getPlatformBreakdown(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { startDate, endDate } = req.query;
                if (!startDate || !endDate) {
                    return api_response_1.apiResponse.badRequest(res, "startDate and endDate are required");
                }
                const validation = validateDateRange(startDate, endDate);
                if (!validation.isValid) {
                    return api_response_1.apiResponse.badRequest(res, validation.error);
                }
                const breakdown = yield dashboard_service_1.dashboardService.getPlatformBreakdown(startDate, endDate);
                return api_response_1.apiResponse.success(res, breakdown, "Platform breakdown fetched successfully");
            }
            catch (error) {
                console.error("Error fetching platform breakdown:", error);
                return api_response_1.apiResponse.error(res, "Failed to fetch platform breakdown");
            }
        });
    }
    getDailyTrends(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { startDate, endDate } = req.query;
                if (!startDate || !endDate) {
                    return api_response_1.apiResponse.badRequest(res, "startDate and endDate are required");
                }
                const validation = validateDateRange(startDate, endDate);
                if (!validation.isValid) {
                    return api_response_1.apiResponse.badRequest(res, validation.error);
                }
                const trends = yield dashboard_service_1.dashboardService.getDailyTrends(startDate, endDate);
                return api_response_1.apiResponse.success(res, trends, "Daily trends fetched successfully");
            }
            catch (error) {
                console.error("Error fetching daily trends:", error);
                return api_response_1.apiResponse.error(res, "Failed to fetch daily trends");
            }
        });
    }
    getRecentOrders(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { limit } = req.query;
                const parsedLimit = limit ? parseInt(limit) : 5;
                if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 50) {
                    return api_response_1.apiResponse.badRequest(res, "limit must be a number between 1 and 50");
                }
                const orders = yield dashboard_service_1.dashboardService.getRecentOrders(parsedLimit);
                return api_response_1.apiResponse.success(res, orders, "Recent orders fetched successfully");
            }
            catch (error) {
                console.error("Error fetching recent orders:", error);
                return api_response_1.apiResponse.error(res, "Failed to fetch recent orders");
            }
        });
    }
}
exports.dashboardController = new DashboardController();
