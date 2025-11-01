import { Router } from "express";
import { dashboardController } from "../controllers/dashboard.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../helpers/authorize";

const router = Router();

// Apply auth middleware to all dashboard routes
router.use(authMiddleware);

// Dashboard endpoints
router.get("/stats", authorize(["ADMIN", "STAFF"]), dashboardController.getStats);
router.get("/category-breakdown", authorize(["ADMIN", "STAFF"]), dashboardController.getCategoryBreakdown);
router.get("/account-breakdown", authorize(["ADMIN", "STAFF"]), dashboardController.getAccountBreakdown);
router.get("/daily-trends", authorize(["ADMIN", "STAFF"]), dashboardController.getDailyTrends);
router.get("/recent-transactions", authorize(["ADMIN", "STAFF"]), dashboardController.getRecentTransactions);

export { router as dashboardRoutes };