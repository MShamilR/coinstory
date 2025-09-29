import { handleCreateOrder } from "../controller/order/create-order-controller";
import { handleSearchProducts } from "../controller/order/search-products-controller";
import { handleSearchOrders } from "../controller/order/search-orders-controller";
import { handleUpdateOrder } from "../controller/order/update-order-controller";
import { handleUpdateOrderStatus } from "../controller/order/update-order-status-controller";
import { handleUpdateCODPaymentStatus } from "../controller/order/update-cod-payment-status-controller";
import express from "express";
import { handleGetOrders } from "../controller/order/get-order-details-controller";
import { authorize } from "../helpers/authorize";
const router = express.Router();

router.post("/create", authorize(["ADMIN"]), handleCreateOrder);
router.put("/update/:orderId", authorize(["ADMIN"]), handleUpdateOrder);
router.patch("/update-status/:orderId", authorize(["ADMIN"]), handleUpdateOrderStatus);
router.patch("/update-cod-payment/:orderId", authorize(["ADMIN"]), handleUpdateCODPaymentStatus);
router.get("/get-orders", authorize(["ADMIN"]), handleGetOrders);
router.get("/search", authorize(["ADMIN"]), handleSearchOrders);
router.get("/search-products", authorize(["ADMIN"]), handleSearchProducts);

export default router;
