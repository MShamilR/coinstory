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
import { dashboardRoutes } from "./routes/dashboard.routes";
import { transactionRoutes } from "./routes/transaction.routes";
import { accountRoutes } from "./routes/account.routes";
import { categoryRoutes } from "./routes/category.routes";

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

// Authorization / Authenticated Routes
authRouter.use("/", authRoute);

app.use("/api/v1.0", publicRouter);
app.use("/api/v1.0/auth", authRouter);
app.use("/api/v1.0/transactions", transactionRoutes);
app.use("/api/v1.0/accounts", accountRoutes);
app.use("/api/v1.0/categories", categoryRoutes);
app.use("/api/v1.0/dashboard", dashboardRoutes);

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
  console.log(`The Money Story API listening on port ${process.env.PORT}`);
});
