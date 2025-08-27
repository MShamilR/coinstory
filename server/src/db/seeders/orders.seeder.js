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
exports.seedOrders = seedOrders;
const setup_1 = require("../setup");
const orders_1 = require("../schema/orders");
const order_products_1 = require("../schema/order-products");
const orderSeedData = [
    // Test Case 1: Standard UNCONFIRMED order from Facebook Marketplace (default form state)
    {
        order: {
            orderNumber: "FBM-2024-001",
            placedAt: new Date("2024-01-15T10:30:00Z"),
            status: "UNCONFIRMED",
            platform: "FACEBOOK_MARKETPLACE",
            collectionAmount: "2750.00",
            deliveryCharge: "250.00",
            orderTotal: "2500.00",
            profitTotal: "500.00",
            billImageUrl: "",
            customerName: "John Doe",
            customerPhone: "+94771234567",
            customerAddress: "123 Main Street",
            customerCity: "Colombo",
            customerState: "Western",
            customerZip: "00300",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "https://facebook.com/johndoe",
            shippingLabelDetails: "",
            dispatchWeight: null,
            isCOD: false,
            deliveryPartner: "CITYPAK",
            trackingNumber: "",
            notes: "",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Non-Stick Frying Pan 28cm",
                internalCode: "NSP-28",
                quantity: 1,
                unitPriceAtPurchase: "2000.00",
                unitPriceAtSale: "2500.00",
                unitProfit: "500.00",
            },
        ],
    },
    // Test Case 2: Multi-product order with calculations
    {
        order: {
            orderNumber: "IG-2024-002",
            placedAt: new Date("2024-01-15T14:15:00Z"),
            status: "CONFIRMED",
            platform: "INSTAGRAM",
            collectionAmount: "5550.00",
            deliveryCharge: "300.00",
            orderTotal: "5250.00",
            profitTotal: "1250.00",
            billImageUrl: "https://example.com/bills/ig-002.jpg",
            customerName: "Jane Smith",
            customerPhone: "+94719876543",
            customerAddress: "456 Galle Road",
            customerCity: "Mount Lavinia",
            customerState: "Western",
            customerZip: "10370",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "https://instagram.com/janesmith",
            shippingLabelDetails: "Fragile items - handle with care",
            dispatchWeight: "2.50",
            isCOD: true,
            deliveryPartner: "PICKME",
            trackingNumber: "PM987654321",
            notes: "Customer requested morning delivery",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Stainless Steel Cookware Set 7-Piece",
                internalCode: "SSC-7P",
                quantity: 2,
                unitPriceAtPurchase: "2000.00",
                unitPriceAtSale: "2500.00",
                unitProfit: "500.00",
            },
            {
                name: "Wooden Cutting Board Set",
                internalCode: "WCB-SET",
                quantity: 1,
                unitPriceAtPurchase: "200.00",
                unitPriceAtSale: "250.00",
                unitProfit: "50.00",
            },
        ],
    },
    // Test Case 3: Zero delivery charge (pickup order)
    {
        order: {
            orderNumber: "FB-2024-003",
            placedAt: new Date("2024-01-14T16:45:00Z"),
            status: "SHIPPED",
            platform: "FACEBOOK",
            collectionAmount: "1800.00",
            deliveryCharge: "0.00",
            orderTotal: "1800.00",
            profitTotal: "300.00",
            billImageUrl: "https://example.com/bills/fb-003.jpg",
            customerName: "Mike Johnson",
            customerPhone: "+94765551234",
            customerAddress: "789 Kandy Road",
            customerCity: "Kadawatha",
            customerState: "Western",
            customerZip: "11850",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "",
            shippingLabelDetails: "Customer pickup arranged",
            dispatchWeight: "0.00",
            isCOD: false,
            deliveryPartner: "PICKUP",
            trackingNumber: "",
            notes: "Office pickup scheduled for Friday 2PM",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Electric Rice Cooker 2L",
                internalCode: "ERC-2L",
                quantity: 1,
                unitPriceAtPurchase: "1500.00",
                unitPriceAtSale: "1800.00",
                unitProfit: "300.00",
            },
        ],
    },
    // Test Case 4: High quantity single product
    {
        order: {
            orderNumber: "TT-2024-004",
            placedAt: new Date("2024-01-14T09:20:00Z"),
            status: "CONFIRMED",
            platform: "TIKTOK",
            collectionAmount: "3250.00",
            deliveryCharge: "250.00",
            orderTotal: "3000.00",
            profitTotal: "1500.00",
            billImageUrl: "",
            customerName: "Sarah Wilson",
            customerPhone: "+94702223333",
            customerAddress: "321 Business District",
            customerCity: "Colombo",
            customerState: "Western",
            customerZip: "00100",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "https://tiktok.com/@sarahw",
            shippingLabelDetails: "Bulk order - multiple packages",
            dispatchWeight: "5.00",
            isCOD: true,
            deliveryPartner: "CITYPAK",
            trackingNumber: "",
            notes: "Bulk order for resale",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Silicone Kitchen Utensil Set",
                internalCode: "SKU-SET",
                quantity: 10,
                unitPriceAtPurchase: "150.00",
                unitPriceAtSale: "300.00",
                unitProfit: "150.00",
            },
        ],
    },
    // Test Case 5: Loss scenario (unitPriceAtSale < unitPriceAtPurchase)
    {
        order: {
            orderNumber: "REF-2024-005",
            placedAt: new Date("2024-01-13T11:30:00Z"),
            status: "RETURNED",
            platform: "REFERRAL",
            collectionAmount: "900.00",
            deliveryCharge: "200.00",
            orderTotal: "700.00",
            profitTotal: "-300.00",
            billImageUrl: "https://example.com/bills/ref-005.jpg",
            customerName: "David Brown",
            customerPhone: "+94758889999",
            customerAddress: "654 Return Street",
            customerCity: "Gampaha",
            customerState: "Western",
            customerZip: "11000",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "",
            shippingLabelDetails: "Return - customer dissatisfied",
            dispatchWeight: "1.20",
            isCOD: false,
            deliveryPartner: "PICKME",
            trackingNumber: "PM111222333",
            notes: "Product returned - quality issues, partial refund given",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Defective Stand Mixer",
                internalCode: "DSM-001",
                quantity: 1,
                unitPriceAtPurchase: "1000.00",
                unitPriceAtSale: "700.00",
                unitProfit: "-300.00",
            },
        ],
    },
    // Test Case 6: Minimal order with empty/undefined optional fields
    {
        order: {
            orderNumber: "MIN-2024-006",
            placedAt: new Date("2024-01-12T15:45:00Z"),
            status: "UNCONFIRMED",
            platform: "OTHER",
            collectionAmount: "500.00",
            deliveryCharge: null,
            orderTotal: "500.00",
            profitTotal: "100.00",
            billImageUrl: "",
            customerName: "Emily Chen",
            customerPhone: "+94712345678",
            customerAddress: "",
            customerCity: "",
            customerState: "",
            customerZip: "",
            customerCountry: "",
            customerProfileUrl: "",
            shippingLabelDetails: "",
            dispatchWeight: null,
            isCOD: false,
            deliveryPartner: "CITYPAK",
            trackingNumber: "",
            notes: "",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Kitchen Scale Digital",
                internalCode: "KSD-001",
                quantity: 1,
                unitPriceAtPurchase: "400.00",
                unitPriceAtSale: "500.00",
                unitProfit: "100.00",
            },
        ],
    },
    // Test Case 7: Complex multi-product with mixed profit margins
    {
        order: {
            orderNumber: "SEO-2024-007",
            placedAt: new Date("2024-01-11T13:20:00Z"),
            status: "SHIPPED",
            platform: "SEO",
            collectionAmount: "8750.00",
            deliveryCharge: "500.00",
            orderTotal: "8250.00",
            profitTotal: "2050.00",
            billImageUrl: "https://example.com/bills/seo-007.jpg",
            customerName: "Alex Thompson",
            customerPhone: "+94777123456",
            customerAddress: "88 Tech Park Road",
            customerCity: "Colombo",
            customerState: "Western",
            customerZip: "00900",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "",
            shippingLabelDetails: "High-value tech bundle - signature required",
            dispatchWeight: "8.50",
            isCOD: false,
            deliveryPartner: "CITYPAK",
            trackingNumber: "CP555777888",
            notes: "Corporate client - invoice sent separately",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Professional Stand Mixer 6L",
                internalCode: "PSM-6L",
                quantity: 1,
                unitPriceAtPurchase: "4500.00",
                unitPriceAtSale: "5500.00",
                unitProfit: "1000.00",
            },
            {
                name: "Chef's Knife Set Premium",
                internalCode: "CKS-PREM",
                quantity: 2,
                unitPriceAtPurchase: "800.00",
                unitPriceAtSale: "1200.00",
                unitProfit: "400.00",
            },
            {
                name: "Cast Iron Dutch Oven 5L",
                internalCode: "CIDO-5L",
                quantity: 1,
                unitPriceAtPurchase: "600.00",
                unitPriceAtSale: "850.00",
                unitProfit: "250.00",
            },
        ],
    },
    // Test Case 8: High delivery charge scenario
    {
        order: {
            orderNumber: "FB-2024-008",
            placedAt: new Date("2024-01-10T08:15:00Z"),
            status: "CONFIRMED",
            platform: "FACEBOOK",
            collectionAmount: "2500.00",
            deliveryCharge: "1000.00",
            orderTotal: "1500.00",
            profitTotal: "200.00",
            billImageUrl: "https://example.com/bills/fb-008.jpg",
            customerName: "Priya Patel",
            customerPhone: "+94704567890",
            customerAddress: "Remote Location, Outer Islands",
            customerCity: "Jaffna",
            customerState: "Northern",
            customerZip: "40000",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "https://facebook.com/priyap",
            shippingLabelDetails: "Express delivery to remote area",
            dispatchWeight: "3.00",
            isCOD: true,
            deliveryPartner: "OTHER",
            trackingNumber: "",
            notes: "Special delivery to remote location - high shipping cost",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "High-End Espresso Machine",
                internalCode: "HEM-001",
                quantity: 1,
                unitPriceAtPurchase: "1300.00",
                unitPriceAtSale: "1500.00",
                unitProfit: "200.00",
            },
        ],
    },
    // Test Case 9: Zero profit scenario (cost price = sale price)
    {
        order: {
            orderNumber: "TT-2024-009",
            placedAt: new Date("2024-01-09T17:30:00Z"),
            status: "SHIPPED",
            platform: "TIKTOK",
            collectionAmount: "1250.00",
            deliveryCharge: "250.00",
            orderTotal: "1000.00",
            profitTotal: "0.00",
            billImageUrl: "",
            customerName: "Rohan Silva",
            customerPhone: "+94713456789",
            customerAddress: "25 Community Center Road",
            customerCity: "Kiribathgoda",
            customerState: "Western",
            customerZip: "11600",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "https://tiktok.com/@rohansilva",
            shippingLabelDetails: "Promotional item - no profit",
            dispatchWeight: "0.75",
            isCOD: false,
            deliveryPartner: "PICKME",
            trackingNumber: "PM444555666",
            notes: "Promotional order - break-even pricing for market entry",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Promotional Kitchen Timer Set",
                internalCode: "PKT-001",
                quantity: 1,
                unitPriceAtPurchase: "1000.00",
                unitPriceAtSale: "1000.00",
                unitProfit: "0.00",
            },
        ],
    },
    // Test Case 10: Maximum fields populated with edge cases
    {
        order: {
            orderNumber: "FULL-2024-010",
            placedAt: new Date("2024-01-08T12:00:00Z"),
            status: "CONFIRMED",
            platform: "INSTAGRAM",
            collectionAmount: "12750.00",
            deliveryCharge: "750.00",
            orderTotal: "12000.00",
            profitTotal: "4000.00",
            billImageUrl: "https://example.com/bills/full-010.jpg",
            customerName: "Samantha Fernando",
            customerPhone: "+94789123456",
            customerAddress: "102 Very Long Address Name With Multiple Districts and Detailed Location Information",
            customerCity: "Colombo",
            customerState: "Western",
            customerZip: "00400",
            customerCountry: "Sri Lanka",
            customerProfileUrl: "https://instagram.com/samanthafernando_verylongusername",
            shippingLabelDetails: "Premium tech bundle - requires special handling, signature confirmation, and insurance coverage",
            dispatchWeight: "15.75",
            isCOD: true,
            deliveryPartner: "CITYPAK",
            trackingNumber: "CP123456789012345",
            notes: "VIP customer - priority processing. Corporate bulk order with special discount. Requires invoice with company details. Schedule delivery between 9-11 AM.",
            createdBy: "admin@example.com",
        },
        products: [
            {
                name: "Premium Kitchen Island Cart with Storage",
                internalCode: "PKIC-001",
                quantity: 1,
                unitPriceAtPurchase: "8000.00",
                unitPriceAtSale: "12000.00",
                unitProfit: "4000.00",
            },
        ],
    },
];
function seedOrders() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("🌱 Starting orders seeding...");
        try {
            // Clear existing data
            console.log("🗑️ Clearing existing order data...");
            yield setup_1.db.delete(order_products_1.orderProducts);
            yield setup_1.db.delete(orders_1.orders);
            for (const seedData of orderSeedData) {
                console.log(`📦 Creating order: ${seedData.order.orderNumber}`);
                // Insert order
                const [insertedOrder] = yield setup_1.db
                    .insert(orders_1.orders)
                    .values(seedData.order)
                    .returning({ id: orders_1.orders.id });
                // Insert order products
                for (const product of seedData.products) {
                    console.log(`  📱 Adding product: ${product.name}`);
                    yield setup_1.db.insert(order_products_1.orderProducts).values(Object.assign({ orderId: insertedOrder.id }, product));
                }
            }
            console.log("✅ Orders seeding completed successfully!");
            console.log(`📊 Created ${orderSeedData.length} orders with their products`);
        }
        catch (error) {
            console.error("❌ Error seeding orders:", error);
            throw error;
        }
    });
}
// Run seeder if called directly
if (require.main === module) {
    seedOrders()
        .then(() => {
        console.log("🎉 Seeding process completed!");
        process.exit(0);
    })
        .catch((error) => {
        console.error("💥 Seeding process failed:", error);
        process.exit(1);
    });
}
