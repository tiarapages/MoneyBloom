import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

async function getDbUser(supabaseId: string, email?: string) {
  let user = await prisma.user.findUnique({ where: { supabaseId } });
  if (!user && email) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      user = await prisma.user.update({ where: { email }, data: { supabaseId } });
    } else {
      user = await prisma.user.create({
        data: { supabaseId, email, username: email.split("@")[0] || "User" }
      });
    }
  }
  return user;
}

// GET /api/transactions
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const dbUser = await getDbUser(authUser.id, authUser.email);
    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get("limit") ?? "50");
    const offset = parseInt(searchParams.get("offset") ?? "0");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const sortBy = searchParams.get("sortBy") ?? "date";
    const sortOrder = searchParams.get("sortOrder") ?? "desc";

    const where: Record<string, unknown> = { userId: dbUser.id };
    if (category) where.category = { name: { contains: category, mode: "insensitive" } };
    if (search) {
      where.OR = [
        { description: { contains: search, mode: "insensitive" } },
        { category: { name: { contains: search, mode: "insensitive" } } },
      ];
    }
    if (dateFrom || dateTo) {
      where.date = {
        ...(dateFrom && { gte: new Date(dateFrom) }),
        ...(dateTo && { lte: new Date(dateTo) }),
      };
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: { [sortBy]: sortOrder },
        take: limit,
        skip: offset,
      }),
      prisma.transaction.count({ where }),
    ]);

    return NextResponse.json({ data: transactions, total });
  } catch (error) {
    console.error("GET /api/transactions error:", error);
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}

// POST /api/transactions
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const dbUser = await getDbUser(authUser.id, authUser.email);
    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const body = await req.json();
    const { amount, categoryId, description, date } = body;

    if (!amount || !categoryId || !date) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find or create category
    let category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      category = await prisma.category.findFirst({ where: { name: { contains: categoryId, mode: "insensitive" } } });
    }
    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    const transaction = await prisma.transaction.create({
      data: {
        userId: dbUser.id,
        categoryId: category.id,
        amount: parseFloat(amount),
        description: description ?? null,
        date: new Date(date),
      },
      include: { category: true },
    });

    // Check budget thresholds and create notifications
    await checkBudgetThresholds(dbUser.id);

    return NextResponse.json({ data: transaction }, { status: 201 });
  } catch (error) {
    console.error("POST /api/transactions error:", error);
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
  }
}

async function checkBudgetThresholds(userId: string) {
  const now = new Date();
  const budget = await prisma.budget.findUnique({ where: { userId } });
  if (!budget || budget.amount === 0) return;

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const result = await prisma.transaction.aggregate({
    where: { userId, date: { gte: startOfMonth, lte: endOfMonth } },
    _sum: { amount: true },
  });

  const total = result._sum.amount ?? 0;
  const percentage = (total / budget.amount) * 100;

  const thresholds = [
    { pct: 50, msg: "You've used 50% of your monthly budget.", type: "info" as const },
    { pct: 80, msg: "You've used 80% of your monthly budget! 🌼", type: "warning" as const },
    { pct: 90, msg: "Warning! You're close to your budget limit (90%) 🟠", type: "warning" as const },
    { pct: 100, msg: "Warning! You are over your monthly budget! 🔴", type: "danger" as const },
  ];

  for (const threshold of thresholds) {
    if (percentage >= threshold.pct) {
      const exists = await prisma.notification.findFirst({
        where: {
          userId,
          message: { contains: `${threshold.pct}%` },
          createdAt: { gte: startOfMonth },
        },
      });
      if (!exists) {
        await prisma.notification.create({
          data: { userId, message: threshold.msg, type: threshold.type },
        });
      }
    }
  }
}
