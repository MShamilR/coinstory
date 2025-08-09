import { handleCreateOrder } from "../controller/order/create-order-controller";
import express from "express";
const router = express.Router();

router.post("/create", handleCreateOrder);

export default router;
