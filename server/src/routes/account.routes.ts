import { Router } from "express";
import { accountController } from "../controllers/account.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../helpers/authorize";

const router = Router();

// Apply auth middleware to all account routes
router.use(authMiddleware);

// Account endpoints
router.get("/", authorize(["ADMIN", "STAFF"]), accountController.getAccounts);
router.get(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  accountController.getAccountById
);
router.post(
  "/",
  authorize(["ADMIN", "STAFF"]),
  accountController.createAccount
);
router.put(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  accountController.updateAccount
);
router.delete(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  accountController.deleteAccount
);

export { router as accountRoutes };
