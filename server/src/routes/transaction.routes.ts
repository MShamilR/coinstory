import { Router } from "express";
import { transactionController } from "../controllers/transaction.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { authorize } from "../helpers/authorize";

const router = Router();

// Apply auth middleware to all transaction routes
router.use(authMiddleware);

// Transaction endpoints
router.get(
  "/",
  authorize(["ADMIN", "STAFF"]),
  transactionController.getTransactions
);
router.get(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  transactionController.getTransactionById
);
router.post(
  "/",
  authorize(["ADMIN", "STAFF"]),
  transactionController.createTransaction
);
router.put(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  transactionController.updateTransaction
);
router.delete(
  "/:id",
  authorize(["ADMIN", "STAFF"]),
  transactionController.deleteTransaction
);
router.post(
  "/bulk-delete",
  authorize(["ADMIN", "STAFF"]),
  transactionController.bulkDeleteTransactions
);

export { router as transactionRoutes };
