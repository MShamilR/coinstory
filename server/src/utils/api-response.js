"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiResponse = void 0;
class ApiResponse {
    success(res, data, message = "Success") {
        return res.status(200).json({
            success: true,
            data,
            messages: [message],
        });
    }
    created(res, data, message = "Created successfully") {
        return res.status(201).json({
            success: true,
            data,
            messages: [message],
        });
    }
    error(res, message = "Internal server error", statusCode = 500) {
        return res.status(statusCode).json({
            success: false,
            messages: [message],
        });
    }
    badRequest(res, message = "Bad request") {
        return res.status(400).json({
            success: false,
            messages: [message],
        });
    }
    unauthorized(res, message = "Unauthorized") {
        return res.status(401).json({
            success: false,
            messages: [message],
        });
    }
    forbidden(res, message = "Forbidden") {
        return res.status(403).json({
            success: false,
            messages: [message],
        });
    }
    notFound(res, message = "Not found") {
        return res.status(404).json({
            success: false,
            messages: [message],
        });
    }
    validationError(res, errors, message = "Validation failed") {
        return res.status(422).json({
            success: false,
            messages: [message],
            errors,
        });
    }
}
exports.apiResponse = new ApiResponse();
