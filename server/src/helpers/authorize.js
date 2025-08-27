"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const api_error_1 = require("../core/api-error");
require("dotenv/config");
const authorize = (roles) => {
    return (req, res, next) => {
        const authorization = req.headers.authorization;
        console.log(authorization);
        if (!authorization)
            throw new api_error_1.AuthFailureError("AUTHORIZATION_REQUIRED", "Auth token not found for this request");
        if (!authorization.trim().startsWith("Bearer ")) {
            throw new api_error_1.AuthFailureError("INVALID_TOKEN", "Your auth token is invalid");
        }
        const token = authorization === null || authorization === void 0 ? void 0 : authorization.split(" ")[1];
        console.log(token);
        try {
            jsonwebtoken_1.default.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decodedToken) => {
                if (err) {
                    if (err.name === "TokenExpiredError") {
                        throw new api_error_1.AuthFailureError("EXPIRED_TOKEN", "Your auth token has expired");
                    }
                    else {
                        throw new api_error_1.AuthFailureError("INVALID_TOKEN", "Your auth token is invalid");
                    }
                }
                console.log(decodedToken);
                const { userInfo: { id, email, role }, } = decodedToken;
                console.log(role);
                if (!roles.includes(role)) {
                    throw new api_error_1.ForbiddenError("USER_UNAUTHORIZED", "You don't have permission to access this endpoint");
                }
                req.user = {
                    id,
                    email,
                    role,
                };
                next();
            });
        }
        catch (error) {
            next(error);
        }
    };
};
exports.authorize = authorize;
