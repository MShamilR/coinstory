import { handleCreateOrder } from "../controller/order/create-order-controller";
import express from "express";
import { handleGetOrders } from "../controller/order/get-order-details-controller";
const router = express.Router();

router.post("/create", handleCreateOrder);
router.get("/get-orders", handleGetOrders);

export default router;
