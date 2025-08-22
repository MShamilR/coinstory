import { Request, Response, NextFunction } from "express";
import { apiResponse } from "../utils/api-response";

// For now, this is a simple auth middleware
// You can implement JWT validation or session-based auth here
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  // Skip auth for now - implement your authentication logic here
  // For example:
  // const token = req.headers.authorization?.replace('Bearer ', '');
  // if (!token) {
  //   return apiResponse.unauthorized(res, "Authentication required");
  // }
  
  // For development, we'll allow all requests
  next();
};