"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleSignIn = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const drizzle_orm_1 = require("drizzle-orm");
const setup_1 = require("../../db/setup");
const users_1 = require("../../db/schema/users");
const api_error_1 = require("../../core/api-error");
const api_response_1 = require("../../core/api-response");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
require("dotenv/config");
const logger_1 = __importDefault(require("../../utils/logger"));
const logger = (0, logger_1.default)("sign-in-controller");
const handleSignIn = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            throw new api_error_1.BadRequestError("EMPTY_CREDENTIALS", "Username and password are required");
        const matchedUser = yield setup_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(users_1.users.email, email),
        });
        if (!matchedUser) {
            logger.error("No user registered", {
                email,
            });
            throw new api_error_1.BadRequestError("USER_NOT_FOUND", "No user is registered with the provided email");
        }
        // evaluate password
        const match = yield bcryptjs_1.default.compare(password, matchedUser.passwordHash);
        if (match) {
            // create JWTs
            const accessToken = jsonwebtoken_1.default.sign({
                userInfo: {
                    id: matchedUser.id,
                    email: matchedUser.email,
                    role: matchedUser.role,
                },
            }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "1d" });
            const refreshToken = jsonwebtoken_1.default.sign({ email: matchedUser.email }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "1d" });
            yield setup_1.db
                .update(users_1.users)
                .set({ refreshToken })
                .where((0, drizzle_orm_1.eq)(users_1.users.email, matchedUser.email));
            // handle incomplete for role OPERATOR if no user is assigned
            new api_response_1.SuccessResponse("SUCCESS", "User signed in successfully", {
                user: matchedUser.email,
                accessToken,
                refreshToken,
            }).send(res);
        }
        else {
            throw new api_error_1.AuthFailureError("INVALID_CREDENTIALS", "Please enter the correct password");
        }
    }
    catch (error) {
        next(error);
    }
});
exports.handleSignIn = handleSignIn;
