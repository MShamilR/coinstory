import { Router } from "express";
import { costsController } from "../controllers/cost.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../helpers/authorize";

const router = Router();

// Apply auth middleware to all cost routes
router.use(authMiddleware);

// Cost endpoints
router.get("/", authorize(["ADMIN", "STAFF"]), costsController.getCosts);
router.get(
  "/stats",
  authorize(["ADMIN", "STAFF"]),
  costsController.getCostStats
);
router.get(
  "/categories",
  authorize(["ADMIN", "STAFF"]),
  costsController.getCostCategories
);
router.get("/:id", authorize(["ADMIN", "STAFF"]), costsController.getCostById);
router.post("/", authorize(["ADMIN", "STAFF"]), costsController.createCost);
router.put("/:id", authorize(["ADMIN", "STAFF"]), costsController.updateCost);
router.delete(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  costsController.deleteCost
);
router.post(
  "/bulk-delete",
  authorize(["ADMIN", "STAFF"]),
  costsController.bulkDeleteCosts
);

export { router as costsRoutes };
