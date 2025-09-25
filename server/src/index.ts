import express, { Request, Response, NextFunction } from "express";
import { createServer } from "node:http";
import {
  NotFoundError,
  ApiError,
  InternalError,
  ErrorType,
} from "./core/api-error";
import "dotenv/config";
import createLogger from "./utils/logger";
import userRoute from "./routes/user-route";
import authRoute from "./routes/auth-route";
import cors, { CorsOptions } from "cors";
import orderRoute from "./routes/order-route";
import { dashboardRoutes } from "./routes/dashboard.routes";
import { costsRoutes } from "./routes/cost.routes";

const app = express();
const server = createServer(app);

const logger = createLogger("index");

// CORS configuration
const corsOptions: CorsOptions = {
  origin: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

app.use(cors(corsOptions));

app.use(express.json());

const publicRouter = express.Router();
const authRouter = express.Router();

// Public Routes
publicRouter.use("/user", userRoute);
publicRouter.use("/order", orderRoute); // TODO: Add authorization

// Authorization / Authenticated Routes
authRouter.use("/", authRoute);

app.use("/api/v1.0", publicRouter);
app.use("/api/v1.0/auth", authRouter);
app.use("/api/v1.0/orders", orderRoute);
app.use("/api/v1.0/dashboard", dashboardRoutes);
app.use("/api/v1.0/costs", costsRoutes);

// Middleware Error Handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ApiError) {
    console.log(err);
    ApiError.handle(err, res);
  } else {
    logger.error(err);
    ApiError.handle(new InternalError(), res);
  }
});

server.listen(process.env.PORT, () => {
  console.log(`living-kitchen-admin listening on port ${process.env.PORT}`);
});
