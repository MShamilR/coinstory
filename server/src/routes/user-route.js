"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// import { validateSignUpEmail } from "../validations/user-validation";
// import { handleSignUpEmail } from "../controller/user/sign-up-email-controller";
// import { handleVerifyEmail } from "../controller/user/verify-email-controller";
const create_user_controller_1 = require("../controller/user/create-user-controller");
const express_1 = __importDefault(require("express"));
// import { appRoles } from "../db/schema/users";
// import { authorize } from "../helpers/authorize";
// import { handleGetUserDetails } from "../controllers/user/get-user-details-controller";
const router = express_1.default.Router();
// router.post("/", authorize([...appRoles]), handleGetUserDetails);
// router.post("/email", validateSignUpEmail, handleSignUpEmail);
// router.post("/email/verify", handleVerifyEmail);
router.post("/create", create_user_controller_1.handleCreateUser);
exports.default = router;
