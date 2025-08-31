import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../helpers/authorize";

const router = Router();

// Apply auth middleware to all dashboard routes
router.use(authMiddleware);

// Dashboard endpoints
router.get("/stats", authorize(["ADMIN"]), dashboardController.getStats);
router.get("/delivery-partner-breakdown", authorize(["ADMIN"]), dashboardController.getDeliveryPartnerBreakdown);
router.get("/platform-breakdown", authorize(["ADMIN"]), dashboardController.getPlatformBreakdown);
router.get("/daily-trends", authorize(["ADMIN"]), dashboardController.getDailyTrends);
router.get("/recent-orders", authorize(["ADMIN"]), dashboardController.getRecentOrders);

export { router as dashboardRoutes };