"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessTokenError = exports.NoDataError = exports.TokenExpiredError = exports.BadTokenError = exports.NoEntryError = exports.ForbiddenError = exports.NotFoundError = exports.BadRequestError = exports.InternalError = exports.AuthFailureError = exports.ApiError = exports.ErrorType = void 0;
//Check
//import { environment } from "../config";
const api_response_1 = require("./api-response");
var ErrorType;
(function (ErrorType) {
    ErrorType["BAD_TOKEN"] = "BadTokenError";
    ErrorType["TOKEN_EXPIRED"] = "TokenExpiredError";
    ErrorType["UNAUTHORIZED"] = "AuthFailureError";
    ErrorType["ACCESS_TOKEN"] = "AccessTokenError";
    ErrorType["INTERNAL"] = "InternalError";
    ErrorType["NOT_FOUND"] = "NotFoundError";
    ErrorType["NO_ENTRY"] = "NoEntryError";
    ErrorType["NO_DATA"] = "NoDataError";
    ErrorType["BAD_REQUEST"] = "BadRequestError";
    ErrorType["FORBIDDEN"] = "ForbiddenError";
})(ErrorType || (exports.ErrorType = ErrorType = {}));
class ApiError extends Error {
    constructor(type, code, message = "error") {
        super(message);
        this.type = type;
        this.code = code;
        this.message = message;
        Object.setPrototypeOf(this, ApiError.prototype);
    }
    static handle(err, res) {
        switch (err.type) {
            case ErrorType.BAD_TOKEN:
            case ErrorType.TOKEN_EXPIRED:
            case ErrorType.UNAUTHORIZED:
                return new api_response_1.AuthFailureResponse(err.code, err.message).send(res);
            case ErrorType.ACCESS_TOKEN:
                return new api_response_1.AccessTokenErrorResponse(err.code, err.message).send(res);
            case ErrorType.INTERNAL:
                return new api_response_1.InternalErrorResponse(err.code, err.message).send(res);
            case ErrorType.NOT_FOUND:
            case ErrorType.NO_ENTRY:
            case ErrorType.NO_DATA:
                return new api_response_1.NotFoundResponse(err.code, err.message).send(res);
            case ErrorType.BAD_REQUEST:
                return new api_response_1.BadRequestResponse(err.code, err.message).send(res);
            case ErrorType.FORBIDDEN:
                return new api_response_1.ForbiddenResponse(err.code, err.message).send(res);
            default: {
                let message = err.message;
                //Check
                // Do not send failure message in production as it may send sensitive data
                //if (environment === "production") message = "Something wrong happened.";
                return new api_response_1.InternalErrorResponse().send(res);
            }
        }
    }
}
exports.ApiError = ApiError;
class AuthFailureError extends ApiError {
    constructor(code, message = "Invalid Credentials") {
        super(ErrorType.UNAUTHORIZED, code, message);
    }
}
exports.AuthFailureError = AuthFailureError;
class InternalError extends ApiError {
    constructor(code = "INTERNAL_ERROR", message = "Internal Error") {
        super(ErrorType.INTERNAL, code, message);
    }
}
exports.InternalError = InternalError;
class BadRequestError extends ApiError {
    constructor(code, message = "Bad Request") {
        super(ErrorType.BAD_REQUEST, code, message);
        Object.setPrototypeOf(this, BadRequestError.prototype);
    }
}
exports.BadRequestError = BadRequestError;
class NotFoundError extends ApiError {
    constructor(code, message = "Not Found") {
        super(ErrorType.NOT_FOUND, code, message);
    }
}
exports.NotFoundError = NotFoundError;
class ForbiddenError extends ApiError {
    constructor(code, message = "Permission denied") {
        super(ErrorType.FORBIDDEN, code, message);
    }
}
exports.ForbiddenError = ForbiddenError;
class NoEntryError extends ApiError {
    constructor(message = "Entry don't exists") {
        super(ErrorType.NO_ENTRY, message);
    }
}
exports.NoEntryError = NoEntryError;
class BadTokenError extends ApiError {
    constructor(message = "Token is not valid") {
        super(ErrorType.BAD_TOKEN, message);
    }
}
exports.BadTokenError = BadTokenError;
class TokenExpiredError extends ApiError {
    constructor(message = "Token is expired") {
        super(ErrorType.TOKEN_EXPIRED, message);
    }
}
exports.TokenExpiredError = TokenExpiredError;
class NoDataError extends ApiError {
    constructor(message = "No data available") {
        super(ErrorType.NO_DATA, message);
    }
}
exports.NoDataError = NoDataError;
class AccessTokenError extends ApiError {
    constructor(message = "Invalid access token") {
        super(ErrorType.ACCESS_TOKEN, message);
    }
}
exports.AccessTokenError = AccessTokenError;
