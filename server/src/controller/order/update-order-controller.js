"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleUpdateOrder = void 0;
const setup_1 = require("../../db/setup");
const orders_1 = require("../../db/schema/orders");
const order_products_1 = require("../../db/schema/order-products");
const drizzle_orm_1 = require("drizzle-orm");
const api_error_1 = require("../../core/api-error");
const api_response_1 = require("../../core/api-response");
const handleUpdateOrder = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { orderId } = req.params;
        const updateData = req.body;
        const userId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId) {
            throw new api_error_1.AuthFailureError("User not authenticated");
        }
        if (!orderId) {
            throw new api_error_1.BadRequestError("Order ID is required");
        }
        // Check if order exists and belongs to user
        const existingOrder = yield setup_1.db
            .select()
            .from(orders_1.orders)
            .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(orders_1.orders.id, parseInt(orderId)), (0, drizzle_orm_1.eq)(orders_1.orders.createdBy, userId.toString())))
            .limit(1);
        if (existingOrder.length === 0) {
            throw new api_error_1.NotFoundError("Order not found or not accessible");
        }
        // Start transaction
        yield setup_1.db.transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            // Update order details
            yield tx
                .update(orders_1.orders)
                .set({
                status: updateData.status,
                platform: updateData.platform,
                customerProfileUrl: updateData.customerProfileUrl,
                shippingLabelDetails: updateData.shippingLabelDetails,
                deliveryPartner: updateData.deliveryPartner,
                dispatchWeight: (_a = updateData.dispatchWeight) === null || _a === void 0 ? void 0 : _a.toString(),
                trackingNumber: updateData.trackingNumber,
                isCOD: updateData.isCOD,
                deliveryCharge: (_b = updateData.deliveryCharge) === null || _b === void 0 ? void 0 : _b.toString(),
                orderTotal: (_c = updateData.orderTotal) === null || _c === void 0 ? void 0 : _c.toString(),
                collectionAmount: (_d = updateData.collectionAmount) === null || _d === void 0 ? void 0 : _d.toString(),
                profitTotal: (_e = updateData.profitTotal) === null || _e === void 0 ? void 0 : _e.toString(),
                notes: updateData.notes,
            })
                .where((0, drizzle_orm_1.eq)(orders_1.orders.id, parseInt(orderId)));
            // Delete existing products
            yield tx
                .delete(order_products_1.orderProducts)
                .where((0, drizzle_orm_1.eq)(order_products_1.orderProducts.orderId, parseInt(orderId)));
            // Insert updated products
            if (updateData.products && updateData.products.length > 0) {
                yield tx.insert(order_products_1.orderProducts).values(updateData.products.map((product) => ({
                    orderId: parseInt(orderId),
                    name: product.name,
                    internalCode: product.internalCode,
                    quantity: product.quantity,
                    unitPriceAtSale: product.unitPriceAtSale.toString(),
                    unitPriceAtPurchase: product.unitPriceAtPurchase.toString(),
                    unitProfit: (product.unitPriceAtSale - product.unitPriceAtPurchase).toString(),
                })));
            }
        }));
        // Fetch updated order with products
        const updatedOrder = yield setup_1.db
            .select({
            id: orders_1.orders.id,
            orderNumber: orders_1.orders.orderNumber,
            status: orders_1.orders.status,
            platform: orders_1.orders.platform,
            customerProfileUrl: orders_1.orders.customerProfileUrl,
            shippingLabelDetails: orders_1.orders.shippingLabelDetails,
            deliveryPartner: orders_1.orders.deliveryPartner,
            dispatchWeight: orders_1.orders.dispatchWeight,
            trackingNumber: orders_1.orders.trackingNumber,
            isCOD: orders_1.orders.isCOD,
            deliveryCharge: orders_1.orders.deliveryCharge,
            orderTotal: orders_1.orders.orderTotal,
            collectionAmount: orders_1.orders.collectionAmount,
            profitTotal: orders_1.orders.profitTotal,
            notes: orders_1.orders.notes,
            placedAt: orders_1.orders.placedAt,
        })
            .from(orders_1.orders)
            .where((0, drizzle_orm_1.eq)(orders_1.orders.id, parseInt(orderId)))
            .limit(1);
        const updatedProducts = yield setup_1.db
            .select({
            id: order_products_1.orderProducts.id,
            name: order_products_1.orderProducts.name,
            internalCode: order_products_1.orderProducts.internalCode,
            quantity: order_products_1.orderProducts.quantity,
            unitPriceAtSale: order_products_1.orderProducts.unitPriceAtSale,
            unitPriceAtPurchase: order_products_1.orderProducts.unitPriceAtPurchase,
        })
            .from(order_products_1.orderProducts)
            .where((0, drizzle_orm_1.eq)(order_products_1.orderProducts.orderId, parseInt(orderId)));
        const orderWithProducts = Object.assign(Object.assign({}, updatedOrder[0]), { products: updatedProducts });
        return new api_response_1.SuccessResponse("ORDER_UPDATED", "Order updated successfully", orderWithProducts).send(res);
    }
    catch (error) {
        console.error("Error updating order:", error);
        return api_error_1.ApiError.handle(new api_error_1.InternalError("INTERNAL_ERROR", "Failed to update order"), res);
    }
});
exports.handleUpdateOrder = handleUpdateOrder;
