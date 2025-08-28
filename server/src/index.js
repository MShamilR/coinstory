"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const node_http_1 = require("node:http");
const api_error_1 = require("./core/api-error");
require("dotenv/config");
const logger_1 = __importDefault(require("./utils/logger"));
const user_route_1 = __importDefault(require("./routes/user-route"));
const auth_route_1 = __importDefault(require("./routes/auth-route"));
const cors_1 = __importDefault(require("cors"));
const order_route_1 = __importDefault(require("./routes/order-route"));
const dashboard_routes_1 = require("./routes/dashboard.routes");
const app = (0, express_1.default)();
const server = (0, node_http_1.createServer)(app);
const logger = (0, logger_1.default)("index");
// CORS configuration
const corsOptions = {
    origin: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};
app.use((0, cors_1.default)(corsOptions));
app.use(express_1.default.json());
const publicRouter = express_1.default.Router();
const authRouter = express_1.default.Router();
// Public Routes
publicRouter.use("/user", user_route_1.default);
publicRouter.use("/order", order_route_1.default); // TODO: Add authorization
// Authorization / Authenticated Routes
authRouter.use("/", auth_route_1.default);
app.use("/api/v1.0", publicRouter);
app.use("/api/v1.0/auth", authRouter);
app.use("/api/v1.0/orders", order_route_1.default);
app.use("/api/v1.0/dashboard", dashboard_routes_1.dashboardRoutes);
// Middleware Error Handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err, req, res, next) => {
    if (err instanceof api_error_1.ApiError) {
        console.log(err);
        api_error_1.ApiError.handle(err, res);
    }
    else {
        logger.error(err);
        api_error_1.ApiError.handle(new api_error_1.InternalError(), res);
    }
});
server.listen(process.env.PORT, () => {
    console.log(`living-kitchen-admin listening on port ${process.env.PORT}`);
});
