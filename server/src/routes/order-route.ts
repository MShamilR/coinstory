import { handleCreateOrder } from "../controller/order/create-order-controller";
import { handleSearchProducts } from "../controller/order/search-products-controller";
import express from "express";
import { handleGetOrders } from "../controller/order/get-order-details-controller";
const router = express.Router();

router.post("/create", handleCreateOrder);
router.get("/get-orders", handleGetOrders);
router.get("/search-products", handleSearchProducts);

export default router;
