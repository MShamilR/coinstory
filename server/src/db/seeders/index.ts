import { seedOrders } from "./orders.seeder";

export async function runAllSeeders() {
  console.log("🚀 Starting database seeding process...");
  
  try {
    await seedOrders();
    console.log("✅ All seeders completed successfully!");
  } catch (error) {
    console.error("❌ Seeding process failed:", error);
    throw error;
  }
}

// Export individual seeders
export { seedOrders };

// Run all seeders if called directly
if (require.main === module) {
  runAllSeeders()
    .then(() => {
      console.log("🎉 Database seeding completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Database seeding failed:", error);
      process.exit(1);
    });
}