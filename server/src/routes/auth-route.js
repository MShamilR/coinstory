"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sign_in_controller_1 = require("../controller/auth/sign-in-controller");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
router.post("/signin", sign_in_controller_1.handleSignIn);
exports.default = router;
