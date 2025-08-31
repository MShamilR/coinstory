import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { appRoles } from "../db/schema/users";
import {
  AuthFailureError,
  ForbiddenError,
  BadRequestError,
} from "../core/api-error";
import { ProtectedRequest } from "../types/app-requests";
import "dotenv/config";

// Test status: tested

type AuthenticatedRole = (typeof appRoles)[number];

export const authorize = (roles: AuthenticatedRole[]) => {
  return (req: ProtectedRequest, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization;
    console.log(authorization);
    if (!authorization)
      throw new AuthFailureError(
        "AUTHORIZATION_REQUIRED",
        "Auth token not found for this request"
      );
    if (!authorization.trim().startsWith("Bearer ")) {
      throw new AuthFailureError("INVALID_TOKEN", "Your auth token is invalid");
    }

    const token = authorization?.split(" ")[1];
    console.log(token);

    try {
      const decodedToken = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET!
      ) as {
        userInfo: { id: number; email: string; role: string };
      };

      console.log(decodedToken);
      const {
        userInfo: { id, email, role },
      } = decodedToken;
      console.log(role);

      if (!roles.includes(role as AuthenticatedRole)) {
        throw new ForbiddenError(
          "USER_UNAUTHORIZED",
          "You don't have permission to access this endpoint"
        );
      }

      req.user = {
        id,
        email,
        role,
      };

      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        next(new AuthFailureError(
          "EXPIRED_TOKEN",
          "Your auth token has expired"
        ));
      } else if (error instanceof jwt.JsonWebTokenError) {
        next(new AuthFailureError(
          "INVALID_TOKEN",
          "Your auth token is invalid"
        ));
      } else {
        next(error);
      }
    }
  };
};
