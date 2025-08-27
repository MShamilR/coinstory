"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardRoutes = void 0;
const express_1 = require("express");
const dashboard_controller_1 = require("../controllers/dashboard.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
exports.dashboardRoutes = router;
// Apply auth middleware to all dashboard routes
router.use(auth_middleware_1.authMiddleware);
// Dashboard endpoints
router.get("/stats", dashboard_controller_1.dashboardController.getStats);
router.get("/delivery-partner-breakdown", dashboard_controller_1.dashboardController.getDeliveryPartnerBreakdown);
router.get("/platform-breakdown", dashboard_controller_1.dashboardController.getPlatformBreakdown);
router.get("/daily-trends", dashboard_controller_1.dashboardController.getDailyTrends);
router.get("/recent-orders", dashboard_controller_1.dashboardController.getRecentOrders);
