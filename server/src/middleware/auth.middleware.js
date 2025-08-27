"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
// For now, this is a simple auth middleware
// You can implement JWT validation or session-based auth here
const authMiddleware = (req, res, next) => {
    // Skip auth for now - implement your authentication logic here
    // For example:
    // const token = req.headers.authorization?.replace('Bearer ', '');
    // if (!token) {
    //   return apiResponse.unauthorized(res, "Authentication required");
    // }
    // For development, we'll allow all requests
    next();
};
exports.authMiddleware = authMiddleware;
