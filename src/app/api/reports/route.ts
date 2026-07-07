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

// GET /api/reports
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const dbUser = await getDbUser(authUser.id, authUser.email);
    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter") ?? "month";
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const chartType = searchParams.get("chartType") ?? "monthly"; // weekly | monthly | yearly

    const now = new Date();
    let startDate: Date;
    let endDate: Date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    switch (filter) {
      case "today":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        break;
      case "week":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        startDate.setHours(0, 0, 0, 0);
        break;
      case "month":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        break;
      case "custom":
        startDate = dateFrom ? new Date(dateFrom) : new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = dateTo ? new Date(dateTo) : endDate;
        endDate.setHours(23, 59, 59, 999);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    }

    const where = { userId: dbUser.id, date: { gte: startDate, lte: endDate } };

    const [transactions, budget] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: { category: true },
        orderBy: { date: "desc" },
      }),
      prisma.budget.findUnique({ where: { userId: dbUser.id } }),
    ]);

    const totalExpenses = (transactions as {amount:number}[]).reduce((sum: number, t: {amount:number}) => sum + t.amount, 0);
    const budgetAmount = budget?.amount ?? 0;

    // Category breakdown
    const categoryMap = new Map<string, { name: string; amount: number; color: string }>();
    for (const t of transactions) {
      const key = t.category.name;
      const existing = categoryMap.get(key);
      if (existing) {
        existing.amount += t.amount;
      } else {
        categoryMap.set(key, { name: key, amount: t.amount, color: t.category.color });
      }
    }
    const categoryBreakdown = Array.from(categoryMap.values()).sort((a, b) => b.amount - a.amount);

    const highestCategory = categoryBreakdown[0]?.name ?? "—";

    // Average daily spending
    const days = Math.max(1, Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const averageDaily = totalExpenses / days;

    // Chart data
    let chartData: { label: string; amount: number }[] = [];

    if (chartType === "weekly") {
      const last7 = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last7.push(d);
      }
      chartData = last7.map((d) => {
        const dayStr = d.toISOString().split("T")[0];
        const dayTotal = transactions
          .filter((t) => (t.date as Date).toISOString().split("T")[0] === dayStr)
          .reduce((sum: number, t: {amount: number}) => sum + t.amount, 0);
        return {
          label: d.toLocaleDateString("en-US", { weekday: "short" }),
          amount: dayTotal,
        };
      });
    } else if (chartType === "monthly") {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const year = now.getFullYear();
      chartData = await Promise.all(
        months.map(async (month, i) => {
          const start = new Date(year, i, 1);
          const end = new Date(year, i + 1, 0, 23, 59, 59, 999);
          const result = await prisma.transaction.aggregate({
            where: { userId: dbUser.id, date: { gte: start, lte: end } },
            _sum: { amount: true },
          });
          return { label: month, amount: result._sum.amount ?? 0 };
        })
      );
    } else if (chartType === "yearly") {
      const currentYear = now.getFullYear();
      chartData = await Promise.all(
        [currentYear - 2, currentYear - 1, currentYear].map(async (year) => {
          const result = await prisma.transaction.aggregate({
            where: {
              userId: dbUser.id,
              date: { gte: new Date(year, 0, 1), lte: new Date(year, 11, 31, 23, 59, 59, 999) },
            },
            _sum: { amount: true },
          });
          return { label: String(year), amount: result._sum.amount ?? 0 };
        })
      );
    }

    return NextResponse.json({
      data: {
        totalExpenses,
        highestCategory,
        averageDaily,
        budgetRemaining: budgetAmount - totalExpenses,
        transactions,
        categoryBreakdown,
        chartData,
      },
    });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 });
  }
}
