import {
  pgTable,
  serial,
  varchar,
  text,
  numeric,
  timestamp,
  boolean,
  integer,
  pgSequence,
} from "drizzle-orm/pg-core";

export const orderNumberSeq = pgSequence("order_number_seq");

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: varchar("order_number", { length: 50 }),
  placedAt: timestamp("placed_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  status: varchar("status", { length: 50 }).notNull(), // UNCONFIRMED, CONFIRMED, SHIPPED, RETURNED, FAKE_ORDER
  platform: varchar("platform", { length: 50 }).notNull(), // FACEBOOK, FACEBOOK_MARKETPLACE, INSTAGRAM, TIKTOK, SEO, REFERRAL, OTHER
  
  // Financial amounts
  collectionAmount: numeric("collection_amount", {
    precision: 10,
    scale: 2,
  }),
  deliveryCharge: numeric("delivery_charge", {
    precision: 10,
    scale: 2,
  }),
  orderTotal: numeric("order_total", { precision: 10, scale: 2 }),
  profitTotal: numeric("profit_total", { precision: 10, scale: 2 }),
  
  // Images and documents
  billImageUrl: varchar("bill_image_url", { length: 500 }),
  
  // Customer information
  customerName: varchar("customer_name", { length: 100 }),
  customerPhone: varchar("customer_phone", { length: 20 }),
  customerAddress: text("customer_address"),
  customerCity: varchar("customer_city", { length: 50 }),
  customerState: varchar("customer_state", { length: 50 }),
  customerZip: varchar("customer_zip", { length: 20 }),
  customerCountry: varchar("customer_country", { length: 50 }),
  customerProfileUrl: varchar("customer_profile_url", { length: 500 }),
  
  // Shipping details
  shippingLabelDetails: text("shipping_label_details"),
  dispatchWeight: numeric("dispatch_weight", { precision: 8, scale: 2 }),
  isCOD: boolean("is_cod").notNull().default(false),
  codPaymentStatus: varchar("cod_payment_status", { length: 20 }).default("PENDING"), // PENDING, PAID
  deliveryPartner: varchar("delivery_partner", { length: 50 }), // CITYPAK, PICKME, PICKUP, OTHER
  trackingNumber: varchar("tracking_number", { length: 100 }),
  
  // Additional information
  notes: text("notes"),
  
  // Audit fields
  createdBy: varchar("created_by", { length: 100 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

