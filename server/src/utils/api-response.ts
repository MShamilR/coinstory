import { Response } from "express";

export type ApiResponseData<T = any> = {
  success: boolean;
  data?: T;
  messages?: string[];
  errors?: any[];
};

class ApiResponse {
  success<T>(res: Response, data: T, message: string = "Success"): Response {
    return res.status(200).json({
      success: true,
      data,
      messages: [message],
    });
  }

  created<T>(res: Response, data: T, message: string = "Created successfully"): Response {
    return res.status(201).json({
      success: true,
      data,
      messages: [message],
    });
  }

  error(res: Response, message: string = "Internal server error", statusCode: number = 500): Response {
    return res.status(statusCode).json({
      success: false,
      messages: [message],
    });
  }

  badRequest(res: Response, message: string = "Bad request"): Response {
    return res.status(400).json({
      success: false,
      messages: [message],
    });
  }

  unauthorized(res: Response, message: string = "Unauthorized"): Response {
    return res.status(401).json({
      success: false,
      messages: [message],
    });
  }

  forbidden(res: Response, message: string = "Forbidden"): Response {
    return res.status(403).json({
      success: false,
      messages: [message],
    });
  }

  notFound(res: Response, message: string = "Not found"): Response {
    return res.status(404).json({
      success: false,
      messages: [message],
    });
  }

  validationError(res: Response, errors: any[], message: string = "Validation failed"): Response {
    return res.status(422).json({
      success: false,
      messages: [message],
      errors,
    });
  }
}

export const apiResponse = new ApiResponse();