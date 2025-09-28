import { db } from "../setup";
import { costs, costCategories } from "../schema/costs";

const costSeedData: Array<{
  date: Date;
  category: (typeof costCategories)[number];
  amount: string;
  description: string;
  createdBy: number;
}> = [
  // INVENTORY costs
  {
    date: new Date("2024-01-15T10:00:00Z"),
    category: "INVENTORY",
    amount: "15000.00",
    description: "Purchase of kitchen cookware inventory - 50 non-stick pans",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-20T14:30:00Z"),
    category: "INVENTORY",
    amount: "8500.00",
    description: "Stainless steel utensil sets - bulk order for Q1",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-25T09:15:00Z"),
    category: "INVENTORY",
    amount: "12750.00",
    description: "Premium knife sets and cutting boards restocking",
    createdBy: 1,
  },

  // MARKETING costs
  {
    date: new Date("2024-01-10T16:45:00Z"),
    category: "MARKETING",
    amount: "2500.00",
    description: "Facebook and Instagram advertising campaign - January",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-18T11:20:00Z"),
    category: "MARKETING",
    amount: "1200.00",
    description: "TikTok promotional content creation and boosting",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-28T13:00:00Z"),
    category: "MARKETING",
    amount: "800.00",
    description: "SEO optimization and Google Ads setup",
    createdBy: 1,
  },

  // SHIPPING costs
  {
    date: new Date("2024-01-12T08:30:00Z"),
    category: "SHIPPING",
    amount: "3200.00",
    description: "Courier services - CityPak bulk deliveries for January",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-22T15:45:00Z"),
    category: "SHIPPING",
    amount: "1850.00",
    description: "PickMe delivery charges for premium orders",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-30T10:15:00Z"),
    category: "SHIPPING",
    amount: "950.00",
    description: "Express shipping for remote area deliveries",
    createdBy: 1,
  },

  // PACKAGING costs
  {
    date: new Date("2024-01-08T12:00:00Z"),
    category: "PACKAGING",
    amount: "1500.00",
    description: "Bubble wrap, boxes, and protective packaging materials",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-16T14:20:00Z"),
    category: "PACKAGING",
    amount: "750.00",
    description: "Branded packaging boxes and custom stickers",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-26T09:40:00Z"),
    category: "PACKAGING",
    amount: "650.00",
    description: "Eco-friendly packaging materials upgrade",
    createdBy: 1,
  },

  // UTILITIES costs
  {
    date: new Date("2024-01-05T10:00:00Z"),
    category: "UTILITIES",
    amount: "4500.00",
    description: "Electricity bill for warehouse and office - January",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-07T11:30:00Z"),
    category: "UTILITIES",
    amount: "1800.00",
    description: "Water utility charges for facilities",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-09T15:15:00Z"),
    category: "UTILITIES",
    amount: "2200.00",
    description: "Internet and telecommunications services",
    createdBy: 1,
  },

  // RENT costs
  {
    date: new Date("2024-01-01T09:00:00Z"),
    category: "RENT",
    amount: "25000.00",
    description: "Monthly rent for warehouse space - January 2024",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-01T09:30:00Z"),
    category: "RENT",
    amount: "15000.00",
    description: "Office space rental - January 2024",
    createdBy: 1,
  },

  // SALARIES costs
  {
    date: new Date("2024-01-31T17:00:00Z"),
    category: "SALARIES",
    amount: "75000.00",
    description: "Monthly salaries for all staff - January 2024",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-31T17:30:00Z"),
    category: "SALARIES",
    amount: "12000.00",
    description: "Performance bonuses and overtime payments",
    createdBy: 1,
  },

  // EQUIPMENT costs
  {
    date: new Date("2024-01-14T13:45:00Z"),
    category: "EQUIPMENT",
    amount: "8500.00",
    description: "New computer and printer for inventory management",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-19T10:20:00Z"),
    category: "EQUIPMENT",
    amount: "3200.00",
    description: "Warehouse shelving units and storage equipment",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-27T16:10:00Z"),
    category: "EQUIPMENT",
    amount: "1950.00",
    description: "Digital scale and packaging equipment maintenance",
    createdBy: 1,
  },

  // SOFTWARE costs
  {
    date: new Date("2024-01-03T12:30:00Z"),
    category: "SOFTWARE",
    amount: "2400.00",
    description: "Annual subscription for inventory management software",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-11T14:15:00Z"),
    category: "SOFTWARE",
    amount: "850.00",
    description: "Accounting software and business tools subscriptions",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-24T11:45:00Z"),
    category: "SOFTWARE",
    amount: "600.00",
    description: "Cloud storage and backup services",
    createdBy: 1,
  },

  // MISCELLANEOUS costs
  {
    date: new Date("2024-01-06T15:30:00Z"),
    category: "MISCELLANEOUS",
    amount: "1200.00",
    description: "Business license renewal and legal documentation",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-13T10:45:00Z"),
    category: "MISCELLANEOUS",
    amount: "750.00",
    description: "Office supplies and miscellaneous business expenses",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-21T13:20:00Z"),
    category: "MISCELLANEOUS",
    amount: "500.00",
    description: "Bank charges and transaction fees",
    createdBy: 1,
  },
  {
    date: new Date("2024-01-29T16:00:00Z"),
    category: "MISCELLANEOUS",
    amount: "350.00",
    description: "Emergency repairs and unexpected expenses",
    createdBy: 1,
  },
];

export async function seedCosts() {
  console.log("🌱 Starting costs seeding...");

  try {
    // Clear existing data
    console.log("🗑️ Clearing existing cost data...");
    await db.delete(costs);

    // Insert cost data
    for (const costData of costSeedData) {
      console.log(
        `💰 Creating cost entry: ${
          costData.category
        } - ${costData.description.substring(0, 50)}...`
      );

      await db.insert(costs).values(costData);
    }

    console.log("✅ Costs seeding completed successfully!");
    console.log(`📊 Created ${costSeedData.length} cost entries`);
  } catch (error) {
    console.error("❌ Error seeding costs:", error);
    throw error;
  }
}

// Run seeder if called directly
if (require.main === module) {
  seedCosts()
    .then(() => {
      console.log("🎉 Seeding process completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Seeding process failed:", error);
      process.exit(1);
    });
}
