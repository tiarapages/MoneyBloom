import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "" });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);

const CATEGORIES = [
  { id: "food", icon: "Utensils" },
  { id: "transport", icon: "Car" },
  { id: "shopping", icon: "ShoppingBag" },
  { id: "bills", icon: "Receipt" },
  { id: "entertainment", icon: "Film" },
  { id: "education", icon: "BookOpen" },
  { id: "health", icon: "HeartPulse" },
  { id: "gift", icon: "Gift" },
  { id: "others", icon: "Package" },
];

async function main() {
  console.log("Updating category icons...");
  for (const cat of CATEGORIES) {
    await prisma.category.updateMany({
      where: { id: cat.id },
      data: { icon: cat.icon },
    });
  }
  console.log("Categories updated successfully!");
}

main()
  .catch((e) => {
    console.error("Error updating categories:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
