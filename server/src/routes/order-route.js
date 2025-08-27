"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const create_order_controller_1 = require("../controller/order/create-order-controller");
const search_products_controller_1 = require("../controller/order/search-products-controller");
const update_order_controller_1 = require("../controller/order/update-order-controller");
const express_1 = __importDefault(require("express"));
const get_order_details_controller_1 = require("../controller/order/get-order-details-controller");
const router = express_1.default.Router();
router.post("/create", create_order_controller_1.handleCreateOrder);
router.put("/update/:orderId", update_order_controller_1.handleUpdateOrder);
router.get("/get-orders", get_order_details_controller_1.handleGetOrders);
router.get("/search-products", search_products_controller_1.handleSearchProducts);
exports.default = router;
