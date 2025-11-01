import { Request, Response } from "express";
import { transactionService } from "../services/transaction.service";
import { apiResponse } from "../utils/api-response";

// Extend Request type to include user
interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

const validateDateFormat = (date: string): boolean => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date);
};

const validateTransactionType = (type: string): boolean => {
  return ["INCOME", "EXPENSE"].includes(type);
};

const validatePaginationParams = (
  page: string,
  limit: string
): { page: number; limit: number; isValid: boolean; error?: string } => {
  const parsedPage = parseInt(page || "1");
  const parsedLimit = parseInt(limit || "10");

  if (isNaN(parsedPage) || parsedPage < 1) {
    return { page: 1, limit: 10, isValid: false, error: "Invalid page number" };
  }

  if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
    return {
      page: parsedPage,
      limit: 10,
      isValid: false,
      error: "Limit must be between 1 and 100",
    };
  }

  return { page: parsedPage, limit: parsedLimit, isValid: true };
};

class TransactionController {
  async getTransactions(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        page,
        limit,
        search,
        type,
        categoryId,
        accountId,
        startDate,
        endDate,
      } = req.query as {
        page?: string;
        limit?: string;
        search?: string;
        type?: string;
        categoryId?: string;
        accountId?: string;
        startDate?: string;
        endDate?: string;
      };

      const pagination = validatePaginationParams(page || "1", limit || "25");
      if (!pagination.isValid) {
        return apiResponse.badRequest(res, pagination.error!);
      }

      if (type && !validateTransactionType(type)) {
        return apiResponse.badRequest(res, "Invalid transaction type");
      }

      if (startDate && !validateDateFormat(startDate)) {
        return apiResponse.badRequest(
          res,
          "Invalid startDate format. Use YYYY-MM-DD"
        );
      }

      if (endDate && !validateDateFormat(endDate)) {
        return apiResponse.badRequest(
          res,
          "Invalid endDate format. Use YYYY-MM-DD"
        );
      }

      const filters = {
        search: search || undefined,
        type: type as "INCOME" | "EXPENSE" | undefined,
        categoryId: categoryId ? parseInt(categoryId) : undefined,
        accountId: accountId ? parseInt(accountId) : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      };

      const result = await transactionService.getTransactions(
        pagination.page,
        pagination.limit,
        filters
      );

      return apiResponse.success(
        res,
        result,
        "Transactions fetched successfully"
      );
    } catch (error) {
      console.error("Error fetching transactions:", error);
      return apiResponse.error(res, "Failed to fetch transactions");
    }
  }

  async getTransactionById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const transactionId = parseInt(id);

      if (isNaN(transactionId)) {
        return apiResponse.badRequest(res, "Invalid transaction ID");
      }

      const transaction = await transactionService.getTransactionById(
        transactionId
      );

      if (!transaction) {
        return apiResponse.notFound(res, "Transaction not found");
      }

      return apiResponse.success(
        res,
        transaction,
        "Transaction fetched successfully"
      );
    } catch (error) {
      console.error("Error fetching transaction:", error);
      return apiResponse.error(res, "Failed to fetch transaction");
    }
  }

  async createTransaction(req: AuthenticatedRequest, res: Response) {
    try {
      const {
        type,
        amount,
        date,
        categoryId,
        accountId,
        description,
        notes,
        attachmentUrl,
        tags,
        customFields,
      } = req.body;
      const createdBy = req.user?.id;

      if (!type || !amount || !date || !categoryId || !accountId || !createdBy) {
        return apiResponse.badRequest(
          res,
          "Missing required fields: type, amount, date, categoryId, accountId"
        );
      }

      if (!validateTransactionType(type)) {
        return apiResponse.badRequest(res, "Invalid transaction type");
      }

      if (!validateDateFormat(date)) {
        return apiResponse.badRequest(
          res,
          "Invalid date format. Use YYYY-MM-DD"
        );
      }

      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return apiResponse.badRequest(res, "Amount must be a positive number");
      }

      const transactionData = {
        type,
        amount: parsedAmount,
        date,
        categoryId: parseInt(categoryId),
        accountId: parseInt(accountId),
        description,
        notes,
        attachmentUrl,
        tags,
        customFields,
        createdBy,
      };

      const newTransaction = await transactionService.createTransaction(
        transactionData
      );

      return apiResponse.created(
        res,
        newTransaction,
        "Transaction created successfully"
      );
    } catch (error) {
      console.error("Error creating transaction:", error);
      return apiResponse.error(res, "Failed to create transaction");
    }
  }

  async updateTransaction(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const {
        type,
        amount,
        date,
        categoryId,
        accountId,
        description,
        notes,
        attachmentUrl,
        tags,
        customFields,
      } = req.body;
      const transactionId = parseInt(id);

      if (isNaN(transactionId)) {
        return apiResponse.badRequest(res, "Invalid transaction ID");
      }

      const existingTransaction = await transactionService.getTransactionById(
        transactionId
      );
      if (!existingTransaction) {
        return apiResponse.notFound(res, "Transaction not found");
      }

      const updates: any = {};

      if (type !== undefined) {
        if (!validateTransactionType(type)) {
          return apiResponse.badRequest(res, "Invalid transaction type");
        }
        updates.type = type;
      }

      if (amount !== undefined) {
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
          return apiResponse.badRequest(
            res,
            "Amount must be a positive number"
          );
        }
        updates.amount = parsedAmount;
      }

      if (date !== undefined) {
        if (!validateDateFormat(date)) {
          return apiResponse.badRequest(
            res,
            "Invalid date format. Use YYYY-MM-DD"
          );
        }
        updates.date = date;
      }

      if (categoryId !== undefined) {
        updates.categoryId = parseInt(categoryId);
      }

      if (accountId !== undefined) {
        updates.accountId = parseInt(accountId);
      }

      if (description !== undefined) {
        updates.description = description;
      }

      if (notes !== undefined) {
        updates.notes = notes;
      }

      if (attachmentUrl !== undefined) {
        updates.attachmentUrl = attachmentUrl;
      }

      if (tags !== undefined) {
        updates.tags = tags;
      }

      if (customFields !== undefined) {
        updates.customFields = customFields;
      }

      const updatedTransaction = await transactionService.updateTransaction(
        transactionId,
        updates
      );

      return apiResponse.success(
        res,
        updatedTransaction,
        "Transaction updated successfully"
      );
    } catch (error) {
      console.error("Error updating transaction:", error);
      return apiResponse.error(res, "Failed to update transaction");
    }
  }

  async deleteTransaction(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const transactionId = parseInt(id);

      if (isNaN(transactionId)) {
        return apiResponse.badRequest(res, "Invalid transaction ID");
      }

      const existingTransaction = await transactionService.getTransactionById(
        transactionId
      );
      if (!existingTransaction) {
        return apiResponse.notFound(res, "Transaction not found");
      }

      await transactionService.deleteTransaction(transactionId);

      return apiResponse.success(
        res,
        { id: transactionId },
        "Transaction deleted successfully"
      );
    } catch (error) {
      console.error("Error deleting transaction:", error);
      return apiResponse.error(res, "Failed to delete transaction");
    }
  }

  async bulkDeleteTransactions(req: AuthenticatedRequest, res: Response) {
    try {
      const { ids } = req.body;

      if (!Array.isArray(ids) || ids.length === 0) {
        return apiResponse.badRequest(
          res,
          "Invalid or empty transaction IDs array"
        );
      }

      const transactionIds = ids
        .map((id) => parseInt(id))
        .filter((id) => !isNaN(id));

      if (transactionIds.length === 0) {
        return apiResponse.badRequest(res, "No valid transaction IDs provided");
      }

      const deletedCount = await transactionService.bulkDeleteTransactions(
        transactionIds
      );

      return apiResponse.success(
        res,
        { deletedCount },
        `${deletedCount} transactions deleted successfully`
      );
    } catch (error) {
      console.error("Error bulk deleting transactions:", error);
      return apiResponse.error(res, "Failed to delete transactions");
    }
  }
}

export const transactionController = new TransactionController();
