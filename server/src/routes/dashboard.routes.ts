import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller";
import { authMiddleware } from "../middleware/auth.middleware";

const router = Router();

// Apply auth middleware to all dashboard routes
router.use(authMiddleware);

// Dashboard endpoints
router.get("/stats", dashboardController.getStats);
router.get("/delivery-partner-breakdown", dashboardController.getDeliveryPartnerBreakdown);
router.get("/platform-breakdown", dashboardController.getPlatformBreakdown);
router.get("/daily-trends", dashboardController.getDailyTrends);
router.get("/recent-orders", dashboardController.getRecentOrders);

export { router as dashboardRoutes };