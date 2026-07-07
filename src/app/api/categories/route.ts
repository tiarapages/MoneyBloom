import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/categories";

// GET /api/categories
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Seed categories if none exist
    const existing = await prisma.category.count();
    if (existing === 0) {
      await prisma.category.createMany({
        data: CATEGORIES.map((c) => ({
          id: c.id,
          name: c.name,
          icon: c.icon,
          color: c.color,
        })),
        skipDuplicates: true,
      });
    }

    const categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });

    return NextResponse.json({ data: categories });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
