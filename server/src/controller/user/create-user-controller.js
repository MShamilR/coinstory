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
exports.handleCreateUser = void 0;
const drizzle_orm_1 = require("drizzle-orm");
const setup_1 = require("../../db/setup");
const users_1 = require("../../db/schema/users");
const api_error_1 = require("../../core/api-error");
const api_response_1 = require("../../core/api-response");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const logger_1 = __importDefault(require("../../utils/logger"));
const logger = (0, logger_1.default)("create-user-controller");
const handleCreateUser = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { firstName, lastName, email, password, role } = req.body;
    try {
        const existingUser = yield setup_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(users_1.users.email, email),
        });
        if (existingUser) {
            throw new api_error_1.BadRequestError("EMAIL_ALREADY_EXISTS", "Email already in use");
        }
        const salt = bcryptjs_1.default.genSaltSync(10);
        const hashedPassword = bcryptjs_1.default.hashSync(password.toString(), salt);
        const newUser = {
            firstName,
            lastName,
            email,
            passwordHash: hashedPassword,
            role,
            isActive: true,
        };
        yield setup_1.db.insert(users_1.users).values(newUser);
        logger.info(`New user created: ${email}`);
        return new api_response_1.CreatedMsgResponse("USER_CREATED", "User created successfully").send(res);
    }
    catch (error) {
        logger.error("Failed to create user", error);
        next(error);
    }
});
exports.handleCreateUser = handleCreateUser;
