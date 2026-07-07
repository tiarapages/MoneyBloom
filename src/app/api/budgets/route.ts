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

// GET /api/budgets
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const dbUser = await getDbUser(authUser.id, authUser.email);
    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const [budget, expensesResult] = await Promise.all([
      prisma.budget.findUnique({ where: { userId: dbUser.id } }),
      prisma.transaction.aggregate({
        where: { userId: dbUser.id, date: { gte: startOfMonth, lte: endOfMonth } },
        _sum: { amount: true },
      }),
    ]);

    const totalExpenses = expensesResult._sum.amount ?? 0;
    const budgetAmount = budget?.amount ?? 0;
    const remaining = budgetAmount - totalExpenses;
    const percentage = budgetAmount > 0 ? (totalExpenses / budgetAmount) * 100 : 0;

    return NextResponse.json({
      data: {
        budget,
        stats: { budget: budgetAmount, totalExpenses, remaining, percentage },
      },
    });
  } catch (error) {
    console.error("GET /api/budgets error:", error);
    return NextResponse.json({ error: "Failed to fetch budget" }, { status: 500 });
  }
}

// PUT /api/budgets
export async function PUT(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const dbUser = await getDbUser(authUser.id, authUser.email);
    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const body = await req.json();
    const { amount } = body;

    if (!amount || isNaN(parseFloat(amount))) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const now = new Date();
    const budget = await prisma.budget.upsert({
      where: { userId: dbUser.id },
      update: { amount: parseFloat(amount), month: now.getMonth() + 1, year: now.getFullYear() },
      create: {
        userId: dbUser.id,
        amount: parseFloat(amount),
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      },
    });

    return NextResponse.json({ data: budget });
  } catch (error) {
    console.error("PUT /api/budgets error:", error);
    return NextResponse.json({ error: "Failed to update budget" }, { status: 500 });
  }
}
