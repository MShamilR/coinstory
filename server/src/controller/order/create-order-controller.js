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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleCreateOrder = void 0;
const setup_1 = require("../../db/setup");
const orders_1 = require("../../db/schema/orders");
const order_products_1 = require("../../db/schema/order-products");
const api_error_1 = require("../../core/api-error");
const api_response_1 = require("../../core/api-response");
const logger_1 = __importDefault(require("../../utils/logger"));
const logger = (0, logger_1.default)("create-order-controller");
const handleCreateOrder = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { orderNumber, placedAt, status, platform, billImageUrl, customerName, customerPhone, customerAddress, customerCity, customerState, customerZip, customerCountry, customerProfileUrl, shippingLabelDetails, dispatchWeight, isCOD, deliveryPartner, trackingNumber, collectionAmount, deliveryCharge, orderTotal, profitTotal, notes, products, } = req.body;
        // Auto-generate order number if not provided
        const finalOrderNumber = orderNumber || `ORD-${Date.now()}`;
        // Validate minimum required fields
        if (!status || !platform || isCOD === undefined) {
            throw new api_error_1.BadRequestError("MISSING_FIELDS", "Missing required order fields: status, platform, isCOD");
        }
        // Validate required delivery details
        if (!shippingLabelDetails) {
            throw new api_error_1.BadRequestError("MISSING_FIELDS", "Customer details are required for shipping");
        }
        // Validate required delivery charge
        if (deliveryCharge === undefined || deliveryCharge === null) {
            throw new api_error_1.BadRequestError("MISSING_FIELDS", "Delivery charge is required");
        }
        // Validate products
        if (!products || products.length === 0) {
            throw new api_error_1.BadRequestError("MISSING_FIELDS", "At least one product is required");
        }
        // Validate each product
        for (const product of products) {
            if (!product.name || !product.internalCode || product.quantity < 1) {
                throw new api_error_1.BadRequestError("INVALID_PRODUCT", "Each product must have a name, internal code, and quantity of at least 1");
            }
        }
        // Insert order
        const [newOrder] = yield setup_1.db
            .insert(orders_1.orders)
            .values({
            orderNumber: finalOrderNumber,
            placedAt: placedAt ? new Date(placedAt) : new Date(),
            status,
            platform,
            billImageUrl: billImageUrl || null,
            customerName: customerName || null,
            customerPhone: customerPhone || null,
            customerAddress: customerAddress || null,
            customerCity: customerCity || null,
            customerState: customerState || null,
            customerZip: customerZip || null,
            customerCountry: customerCountry || null,
            customerProfileUrl: customerProfileUrl || null,
            shippingLabelDetails: shippingLabelDetails || null,
            dispatchWeight: dispatchWeight ? dispatchWeight.toString() : null,
            isCOD,
            deliveryPartner: deliveryPartner || null,
            trackingNumber: trackingNumber || null,
            collectionAmount: collectionAmount ? collectionAmount.toString() : null,
            deliveryCharge: deliveryCharge ? deliveryCharge.toString() : null,
            orderTotal: orderTotal ? orderTotal.toString() : null,
            profitTotal: profitTotal ? profitTotal.toString() : null,
            notes: notes || null,
            createdBy: "system",
        })
            .returning();
        // Insert order products if any
        if (products && products.length > 0) {
            yield setup_1.db.insert(order_products_1.orderProducts).values(products.map((product) => {
                var _a;
                return ({
                    orderId: newOrder.id,
                    name: product.name,
                    internalCode: product.internalCode || ((_a = product.id) === null || _a === void 0 ? void 0 : _a.toString()),
                    quantity: product.quantity,
                    unitPriceAtPurchase: product.unitPriceAtPurchase.toString(),
                    unitPriceAtSale: product.unitPriceAtSale.toString(),
                    unitProfit: product.unitProfit.toString(),
                });
            }));
        }
        new api_response_1.SuccessResponse("SUCCESS", "Order created successfully", {
            orderId: newOrder.id,
        }).send(res);
    }
    catch (error) {
        next(error);
    }
});
exports.handleCreateOrder = handleCreateOrder;
