import { Router } from "express";
import { categoryController } from "../controllers/category.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../helpers/authorize";

const router = Router();

// Apply auth middleware to all category routes
router.use(authMiddleware);

// Category endpoints
router.get(
  "/",
  authorize(["ADMIN", "STAFF"]),
  categoryController.getCategories
);
router.get(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  categoryController.getCategoryById
);
router.post(
  "/",
  authorize(["ADMIN", "STAFF"]),
  categoryController.createCategory
);
router.put(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  categoryController.updateCategory
);
router.delete(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  categoryController.deleteCategory
);

export { router as categoryRoutes };
