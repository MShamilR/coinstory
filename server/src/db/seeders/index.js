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
exports.seedOrders = void 0;
exports.runAllSeeders = runAllSeeders;
const orders_seeder_1 = require("./orders.seeder");
Object.defineProperty(exports, "seedOrders", { enumerable: true, get: function () { return orders_seeder_1.seedOrders; } });
function runAllSeeders() {
    return __awaiter(this, void 0, void 0, function* () {
        console.log("🚀 Starting database seeding process...");
        try {
            yield (0, orders_seeder_1.seedOrders)();
            console.log("✅ All seeders completed successfully!");
        }
        catch (error) {
            console.error("❌ Seeding process failed:", error);
            throw error;
        }
    });
}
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
