import { db } from "../setup";
import { orders } from "../schema/orders";
import { orderProducts } from "../schema/order-products";

const orderSeedData = [
  {
    order: {
      orderNumber: "FB-2024-001",
      placedAt: new Date("2024-01-15T10:30:00Z"),
      status: "CONFIRMED",
      platform: "FACEBOOK",
      collectionAmount: "2750.00",
      deliveryCharge: "250.00",
      orderTotal: "2500.00",
      profitTotal: "500.00",
      billImageUrl: "https://example.com/bills/fb-001.jpg",
      customerName: "John Doe",
      customerPhone: "+94771234567",
      customerAddress: "123 Main Street, Colombo 03",
      customerCity: "Colombo",
      customerState: "Western",
      customerZip: "00300",
      customerCountry: "Sri Lanka",
      customerProfileUrl: "https://facebook.com/johndoe",
      shippingLabelDetails: "Handle with care - Electronics",
      dispatchWeight: "0.85",
      isCOD: true,
      deliveryPartner: "CITYPAK",
      trackingNumber: "CP123456789",
      notes: "Customer requested express delivery",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Wireless Bluetooth Headphones",
        internalCode: "WBH-001",
        quantity: 1,
        unitPriceAtPurchase: "1500.00",
        unitPriceAtSale: "2000.00",
        unitProfit: "500.00",
      },
      {
        name: "Phone Case - iPhone 14",
        internalCode: "PC-IP14",
        quantity: 1,
        unitPriceAtPurchase: "300.00",
        unitPriceAtSale: "500.00",
        unitProfit: "200.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "IG-2024-002",
      placedAt: new Date("2024-01-15T14:15:00Z"),
      status: "SHIPPED",
      platform: "INSTAGRAM",
      collectionAmount: "3450.00",
      deliveryCharge: "250.00",
      orderTotal: "3200.00",
      profitTotal: "800.00",
      billImageUrl: "https://example.com/bills/ig-002.jpg",
      customerName: "Jane Smith",
      customerPhone: "+94719876543",
      customerAddress: "456 Galle Road, Mount Lavinia",
      customerCity: "Mount Lavinia",
      customerState: "Western",
      customerZip: "10370",
      customerCountry: "Sri Lanka",
      customerProfileUrl: "https://instagram.com/janesmith",
      shippingLabelDetails: "Fragile - Smart Watch",
      dispatchWeight: "0.45",
      isCOD: false,
      deliveryPartner: "PICKME",
      trackingNumber: "PM987654321",
      notes: "Already paid via bank transfer",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Smart Watch Series 8",
        internalCode: "SW-S8",
        quantity: 1,
        unitPriceAtPurchase: "2400.00",
        unitPriceAtSale: "3200.00",
        unitProfit: "800.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "TT-2024-003",
      placedAt: new Date("2024-01-14T16:45:00Z"),
      status: "UNCONFIRMED",
      platform: "TIKTOK",
      collectionAmount: "2050.00",
      deliveryCharge: "250.00",
      orderTotal: "1800.00",
      profitTotal: "300.00",
      billImageUrl: null,
      customerName: "Mike Johnson",
      customerPhone: "+94765551234",
      customerAddress: "789 Kandy Road, Kadawatha",
      customerCity: "Kadawatha",
      customerState: "Western",
      customerZip: "11850",
      customerCountry: "Sri Lanka",
      customerProfileUrl: "https://tiktok.com/@mikej",
      shippingLabelDetails: null,
      dispatchWeight: null,
      isCOD: true,
      deliveryPartner: "CITYPAK",
      trackingNumber: null,
      notes: "Customer to confirm address",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Portable Bluetooth Speaker",
        internalCode: "PBS-001",
        quantity: 1,
        unitPriceAtPurchase: "1500.00",
        unitPriceAtSale: "1800.00",
        unitProfit: "300.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "FB-2024-004",
      placedAt: new Date("2024-01-14T09:20:00Z"),
      status: "FAKE_ORDER",
      platform: "FACEBOOK_MARKETPLACE",
      collectionAmount: "0.00",
      deliveryCharge: "0.00",
      orderTotal: "0.00",
      profitTotal: "0.00",
      billImageUrl: null,
      customerName: "Sarah Wilson",
      customerPhone: "+94702223333",
      customerAddress: null,
      customerCity: null,
      customerState: null,
      customerZip: null,
      customerCountry: null,
      customerProfileUrl: "https://facebook.com/sarahw",
      shippingLabelDetails: null,
      dispatchWeight: null,
      isCOD: false,
      deliveryPartner: null,
      trackingNumber: null,
      notes: "Suspected fake order - no response after confirmation attempts",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "USB-C Fast Charger",
        internalCode: "UFC-001",
        quantity: 1,
        unitPriceAtPurchase: "800.00",
        unitPriceAtSale: "1200.00",
        unitProfit: "400.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "IG-2024-005",
      placedAt: new Date("2024-01-13T11:30:00Z"),
      status: "CONFIRMED",
      platform: "INSTAGRAM",
      collectionAmount: "4500.00",
      deliveryCharge: "0.00",
      orderTotal: "4500.00",
      profitTotal: "1200.00",
      billImageUrl: "https://example.com/bills/ig-005.jpg",
      customerName: "David Brown",
      customerPhone: "+94758889999",
      customerAddress: "321 Negombo Road, Ja-Ela",
      customerCity: "Ja-Ela",
      customerState: "Western",
      customerZip: "11350",
      customerCountry: "Sri Lanka",
      customerProfileUrl: "https://instagram.com/davidb",
      shippingLabelDetails: "Customer pickup - Office accessories",
      dispatchWeight: "1.20",
      isCOD: false,
      deliveryPartner: "PICKUP",
      trackingNumber: null,
      notes: "Customer will collect from office on Monday",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Adjustable Laptop Stand",
        internalCode: "ALS-001",
        quantity: 1,
        unitPriceAtPurchase: "2200.00",
        unitPriceAtSale: "2800.00",
        unitProfit: "600.00",
      },
      {
        name: "USB Hub 7-Port",
        internalCode: "UH-7P",
        quantity: 1,
        unitPriceAtPurchase: "1100.00",
        unitPriceAtSale: "1700.00",
        unitProfit: "600.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "SEO-2024-006",
      placedAt: new Date("2024-01-12T15:45:00Z"),
      status: "SHIPPED",
      platform: "SEO",
      collectionAmount: "5250.00",
      deliveryCharge: "250.00",
      orderTotal: "5000.00",
      profitTotal: "1500.00",
      billImageUrl: "https://example.com/bills/seo-006.jpg",
      customerName: "Emily Chen",
      customerPhone: "+94712345678",
      customerAddress: "159 Havelock Road, Colombo 05",
      customerCity: "Colombo",
      customerState: "Western",
      customerZip: "00500",
      customerCountry: "Sri Lanka",
      customerProfileUrl: null,
      shippingLabelDetails: "High-value electronics - signature required",
      dispatchWeight: "2.10",
      isCOD: true,
      deliveryPartner: "CITYPAK",
      trackingNumber: "CP555777888",
      notes: "Found us through Google search",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Gaming Mechanical Keyboard",
        internalCode: "GMK-001",
        quantity: 1,
        unitPriceAtPurchase: "3500.00",
        unitPriceAtSale: "5000.00",
        unitProfit: "1500.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "REF-2024-007",
      placedAt: new Date("2024-01-11T13:20:00Z"),
      status: "RETURNED",
      platform: "REFERRAL",
      collectionAmount: "1550.00",
      deliveryCharge: "300.00",
      orderTotal: "1250.00",
      profitTotal: "0.00",
      billImageUrl: "https://example.com/bills/ref-007.jpg",
      customerName: "Alex Thompson",
      customerPhone: "+94777123456",
      customerAddress: "88 Baseline Road, Colombo 09",
      customerCity: "Colombo",
      customerState: "Western",
      customerZip: "00900",
      customerCountry: "Sri Lanka",
      customerProfileUrl: null,
      shippingLabelDetails: "Return processed - defective item",
      dispatchWeight: "0.30",
      isCOD: true,
      deliveryPartner: "PICKME",
      trackingNumber: "PM111222333",
      notes: "Customer complaint - item defective, full refund processed",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Wireless Mouse Pad",
        internalCode: "WMP-001",
        quantity: 1,
        unitPriceAtPurchase: "950.00",
        unitPriceAtSale: "1250.00",
        unitProfit: "300.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "FB-2024-008",
      placedAt: new Date("2024-01-10T08:15:00Z"),
      status: "CONFIRMED",
      platform: "FACEBOOK",
      collectionAmount: "3750.00",
      deliveryCharge: "250.00",
      orderTotal: "3500.00",
      profitTotal: "900.00",
      billImageUrl: "https://example.com/bills/fb-008.jpg",
      customerName: "Priya Patel",
      customerPhone: "+94704567890",
      customerAddress: "77 Temple Road, Maharagama",
      customerCity: "Maharagama",
      customerState: "Western",
      customerZip: "10280",
      customerCountry: "Sri Lanka",
      customerProfileUrl: "https://facebook.com/priyap",
      shippingLabelDetails: "Beauty products - handle gently",
      dispatchWeight: "0.65",
      isCOD: false,
      deliveryPartner: "CITYPAK",
      trackingNumber: "CP999888777",
      notes: "Regular customer - expedite processing",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "LED Ring Light 18-inch",
        internalCode: "LRL-18",
        quantity: 1,
        unitPriceAtPurchase: "2600.00",
        unitPriceAtSale: "3500.00",
        unitProfit: "900.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "TT-2024-009",
      placedAt: new Date("2024-01-09T17:30:00Z"),
      status: "SHIPPED",
      platform: "TIKTOK",
      collectionAmount: "2800.00",
      deliveryCharge: "300.00",
      orderTotal: "2500.00",
      profitTotal: "700.00",
      billImageUrl: "https://example.com/bills/tt-009.jpg",
      customerName: "Rohan Silva",
      customerPhone: "+94713456789",
      customerAddress: "25 Gampaha Road, Kiribathgoda",
      customerCity: "Kiribathgoda",
      customerState: "Western",
      customerZip: "11600",
      customerCountry: "Sri Lanka",
      customerProfileUrl: "https://tiktok.com/@rohansilva",
      shippingLabelDetails: "Fitness equipment - heavy package",
      dispatchWeight: "3.50",
      isCOD: true,
      deliveryPartner: "PICKME",
      trackingNumber: "PM444555666",
      notes: "Customer very satisfied with previous orders",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Resistance Bands Set",
        internalCode: "RBS-001",
        quantity: 1,
        unitPriceAtPurchase: "1800.00",
        unitPriceAtSale: "2500.00",
        unitProfit: "700.00",
      },
    ],
  },
  {
    order: {
      orderNumber: "OTHER-2024-010",
      placedAt: new Date("2024-01-08T12:00:00Z"),
      status: "CONFIRMED",
      platform: "OTHER",
      collectionAmount: "6750.00",
      deliveryCharge: "750.00",
      orderTotal: "6000.00",
      profitTotal: "2000.00",
      billImageUrl: "https://example.com/bills/other-010.jpg",
      customerName: "Samantha Fernando",
      customerPhone: "+94789123456",
      customerAddress: "102 Duplication Road, Colombo 04",
      customerCity: "Colombo",
      customerState: "Western",
      customerZip: "00400",
      customerCountry: "Sri Lanka",
      customerProfileUrl: null,
      shippingLabelDetails: "Tech bundle - multiple items, handle carefully",
      dispatchWeight: "4.20",
      isCOD: false,
      deliveryPartner: "OTHER",
      trackingNumber: "CUST123456789",
      notes: "Corporate client - bulk order discount applied",
      createdBy: "admin@example.com",
    },
    products: [
      {
        name: "Wireless Charging Pad",
        internalCode: "WCP-001",
        quantity: 2,
        unitPriceAtPurchase: "1500.00",
        unitPriceAtSale: "2000.00",
        unitProfit: "500.00",
      },
      {
        name: "Power Bank 20000mAh",
        internalCode: "PB-20K",
        quantity: 1,
        unitPriceAtPurchase: "1500.00",
        unitPriceAtSale: "2000.00",
        unitProfit: "500.00",
      },
    ],
  },
];

export async function seedOrders() {
  console.log("🌱 Starting orders seeding...");

  try {
    // Clear existing data
    console.log("🗑️ Clearing existing order data...");
    await db.delete(orderProducts);
    await db.delete(orders);

    for (const seedData of orderSeedData) {
      console.log(`📦 Creating order: ${seedData.order.orderNumber}`);
      
      // Insert order
      const [insertedOrder] = await db
        .insert(orders)
        .values(seedData.order)
        .returning({ id: orders.id });

      // Insert order products
      for (const product of seedData.products) {
        console.log(`  📱 Adding product: ${product.name}`);
        await db.insert(orderProducts).values({
          orderId: insertedOrder.id,
          ...product,
        });
      }
    }

    console.log("✅ Orders seeding completed successfully!");
    console.log(`📊 Created ${orderSeedData.length} orders with their products`);
  } catch (error) {
    console.error("❌ Error seeding orders:", error);
    throw error;
  }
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