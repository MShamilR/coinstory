"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orders = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.orders = (0, pg_core_1.pgTable)("orders", {
    id: (0, pg_core_1.serial)("id").primaryKey(),
    orderNumber: (0, pg_core_1.varchar)("order_number", { length: 50 }).notNull(),
    placedAt: (0, pg_core_1.timestamp)("placed_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
    status: (0, pg_core_1.varchar)("status", { length: 50 }).notNull(), // UNCONFIRMED, CONFIRMED, SHIPPED, RETURNED, FAKE_ORDER
    platform: (0, pg_core_1.varchar)("platform", { length: 50 }).notNull(), // FACEBOOK, FACEBOOK_MARKETPLACE, INSTAGRAM, TIKTOK, SEO, REFERRAL, OTHER
    // Financial amounts
    collectionAmount: (0, pg_core_1.numeric)("collection_amount", {
        precision: 10,
        scale: 2,
    }),
    deliveryCharge: (0, pg_core_1.numeric)("delivery_charge", {
        precision: 10,
        scale: 2,
    }),
    orderTotal: (0, pg_core_1.numeric)("order_total", { precision: 10, scale: 2 }),
    profitTotal: (0, pg_core_1.numeric)("profit_total", { precision: 10, scale: 2 }),
    // Images and documents
    billImageUrl: (0, pg_core_1.varchar)("bill_image_url", { length: 500 }),
    // Customer information
    customerName: (0, pg_core_1.varchar)("customer_name", { length: 100 }),
    customerPhone: (0, pg_core_1.varchar)("customer_phone", { length: 20 }),
    customerAddress: (0, pg_core_1.text)("customer_address"),
    customerCity: (0, pg_core_1.varchar)("customer_city", { length: 50 }),
    customerState: (0, pg_core_1.varchar)("customer_state", { length: 50 }),
    customerZip: (0, pg_core_1.varchar)("customer_zip", { length: 20 }),
    customerCountry: (0, pg_core_1.varchar)("customer_country", { length: 50 }),
    customerProfileUrl: (0, pg_core_1.varchar)("customer_profile_url", { length: 500 }),
    // Shipping details
    shippingLabelDetails: (0, pg_core_1.text)("shipping_label_details"),
    dispatchWeight: (0, pg_core_1.numeric)("dispatch_weight", { precision: 8, scale: 2 }),
    isCOD: (0, pg_core_1.boolean)("is_cod").notNull().default(false),
    deliveryPartner: (0, pg_core_1.varchar)("delivery_partner", { length: 50 }), // CITYPAK, PICKME, PICKUP, OTHER
    trackingNumber: (0, pg_core_1.varchar)("tracking_number", { length: 100 }),
    // Additional information
    notes: (0, pg_core_1.text)("notes"),
    // Audit fields
    createdBy: (0, pg_core_1.varchar)("created_by", { length: 100 }).notNull(),
    createdAt: (0, pg_core_1.timestamp)("created_at", { withTimezone: true })
        .defaultNow()
        .notNull(),
});
