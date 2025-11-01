import { Request, Response } from "express";
import { accountService } from "../services/account.service";
import { apiResponse } from "../utils/api-response";

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

const validateAccountType = (type: string): boolean => {
  return ["CASH", "BANK", "CREDIT_CARD", "DIGITAL_WALLET", "OTHER"].includes(
    type
  );
};

class AccountController {
  async getAccounts(req: AuthenticatedRequest, res: Response) {
    try {
      const { includeInactive } = req.query as {
        includeInactive?: string;
      };

      const accounts = await accountService.getAccounts(
        includeInactive === "true"
      );

      return apiResponse.success(res, accounts, "Accounts fetched successfully");
    } catch (error) {
      console.error("Error fetching accounts:", error);
      return apiResponse.error(res, "Failed to fetch accounts");
    }
  }

  async getAccountById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const accountId = parseInt(id);

      if (isNaN(accountId)) {
        return apiResponse.badRequest(res, "Invalid account ID");
      }

      const account = await accountService.getAccountById(accountId);

      if (!account) {
        return apiResponse.notFound(res, "Account not found");
      }

      return apiResponse.success(res, account, "Account fetched successfully");
    } catch (error) {
      console.error("Error fetching account:", error);
      return apiResponse.error(res, "Failed to fetch account");
    }
  }

  async createAccount(req: AuthenticatedRequest, res: Response) {
    try {
      const { name, type, balance, currency, color, icon, notes } = req.body;
      const createdBy = req.user?.id;

      if (!name || !type || !createdBy) {
        return apiResponse.badRequest(
          res,
          "Missing required fields: name, type"
        );
      }

      if (!validateAccountType(type)) {
        return apiResponse.badRequest(res, "Invalid account type");
      }

      const accountData = {
        name,
        type,
        balance: balance !== undefined ? parseFloat(balance) : 0,
        currency: currency || "LKR",
        color,
        icon,
        notes,
        createdBy,
      };

      const newAccount = await accountService.createAccount(accountData);

      return apiResponse.created(
        res,
        newAccount,
        "Account created successfully"
      );
    } catch (error) {
      console.error("Error creating account:", error);
      return apiResponse.error(res, "Failed to create account");
    }
  }

  async updateAccount(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { name, type, balance, currency, color, icon, isActive, notes } =
        req.body;
      const accountId = parseInt(id);

      if (isNaN(accountId)) {
        return apiResponse.badRequest(res, "Invalid account ID");
      }

      const existingAccount = await accountService.getAccountById(accountId);
      if (!existingAccount) {
        return apiResponse.notFound(res, "Account not found");
      }

      const updates: any = {};

      if (name !== undefined) updates.name = name;
      if (type !== undefined) {
        if (!validateAccountType(type)) {
          return apiResponse.badRequest(res, "Invalid account type");
        }
        updates.type = type;
      }
      if (balance !== undefined) updates.balance = parseFloat(balance);
      if (currency !== undefined) updates.currency = currency;
      if (color !== undefined) updates.color = color;
      if (icon !== undefined) updates.icon = icon;
      if (isActive !== undefined) updates.isActive = isActive;
      if (notes !== undefined) updates.notes = notes;

      const updatedAccount = await accountService.updateAccount(
        accountId,
        updates
      );

      return apiResponse.success(
        res,
        updatedAccount,
        "Account updated successfully"
      );
    } catch (error) {
      console.error("Error updating account:", error);
      return apiResponse.error(res, "Failed to update account");
    }
  }

  async deleteAccount(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const accountId = parseInt(id);

      if (isNaN(accountId)) {
        return apiResponse.badRequest(res, "Invalid account ID");
      }

      const existingAccount = await accountService.getAccountById(accountId);
      if (!existingAccount) {
        return apiResponse.notFound(res, "Account not found");
      }

      await accountService.deleteAccount(accountId);

      return apiResponse.success(
        res,
        { id: accountId },
        "Account deleted successfully"
      );
    } catch (error) {
      console.error("Error deleting account:", error);
      return apiResponse.error(res, "Failed to delete account");
    }
  }
}

export const accountController = new AccountController();
