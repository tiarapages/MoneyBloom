import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "" });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as ConstructorParameters<typeof PrismaClient>[0]);


const CATEGORIES = [
  { id: "food", name: "Food", icon: "Utensils", color: "#F88B53" },
  { id: "transport", name: "Transport", icon: "Car", color: "#BFD1F4" },
  { id: "shopping", name: "Shopping", icon: "ShoppingBag", color: "#DA74A3" },
  { id: "bills", name: "Bills", icon: "Receipt", color: "#6D3A52" },
  { id: "entertainment", name: "Entertainment", icon: "Film", color: "#F4D77A" },
  { id: "education", name: "Education", icon: "BookOpen", color: "#C9CE67" },
  { id: "health", name: "Health", icon: "HeartPulse", color: "#DA74A3" },
  { id: "gift", name: "Gift", icon: "Gift", color: "#F88B53" },
  { id: "others", name: "Others", icon: "Package", color: "#BFD1F4" },
];

async function main() {
  console.log("🌸 Seeding MoneyBloom database...");

  // Upsert categories
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: { name: cat.name, icon: cat.icon, color: cat.color },
      create: cat,
    });
  }

  console.log("✅ Categories seeded:", CATEGORIES.length);
  console.log("🌼 Database ready! Create an account to start tracking expenses.");
}

main()
  .catch((e) => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
