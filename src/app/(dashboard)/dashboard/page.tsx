"use client";

import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { TrendingDown, CalendarDays, Wallet, Calendar } from "lucide-react";
import { toast } from "sonner";

import { TopBar } from "@/components/layout/TopBar";
import { GreetingCard } from "@/components/dashboard/GreetingCard";
import { BudgetCard } from "@/components/dashboard/BudgetCard";
import { SpendingChart } from "@/components/dashboard/SpendingChart";
import { PieChartCard } from "@/components/dashboard/PieChartCard";
import { MonthlyBarChart } from "@/components/dashboard/MonthlyBarChart";
import { RecentTransactions } from "@/components/dashboard/RecentTransactions";
import { FloatingActionButton } from "@/components/shared/FloatingActionButton";
import { AddExpenseModal } from "@/components/modals/AddExpenseModal";
import { EditExpenseModal } from "@/components/modals/EditExpenseModal";
import { EditBudgetModal } from "@/components/modals/EditBudgetModal";

import { formatCurrency, getLast7Days, getStartOfMonth, getEndOfMonth } from "@/lib/utils";
import { Transaction, BudgetStats, DailySpending, CategorySpending, MonthlySpending } from "@/types";

interface DashboardData {
  user: { username: string; currency: string } | null;
  budgetStats: BudgetStats;
  todayTotal: number;
  monthTotal: number;
  weeklyData: DailySpending[];
  categoryData: CategorySpending[];
  monthlyData: MonthlySpending[];
  recentTransactions: Transaction[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>({
    user: null,
    budgetStats: { budget: 0, totalExpenses: 0, remaining: 0, percentage: 0 },
    todayTotal: 0,
    monthTotal: 0,
    weeklyData: [],
    categoryData: [],
    monthlyData: [],
    recentTransactions: [],
  });
  const [chartFilter, setChartFilter] = useState<"weekly" | "monthly" | "yearly">("monthly");
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const currency = data.user?.currency ?? "IDR";

  const fetchAll = useCallback(async () => {
    try {
      const [profileRes, budgetRes, txRes, reportRes] = await Promise.all([
        fetch("/api/profile", { cache: "no-store" }),
        fetch("/api/budgets", { cache: "no-store" }),
        fetch("/api/transactions?limit=10", { cache: "no-store" }),
        fetch(`/api/reports?filter=month&chartType=${chartFilter}`, { cache: "no-store" }),
      ]);

      const [profileJson, budgetJson, txJson, reportJson] = await Promise.all([
        profileRes.json(),
        budgetRes.json(),
        txRes.json(),
        reportRes.json(),
      ]);

      const user = profileJson.data;
      const budgetData = budgetJson.data;
      const transactions: Transaction[] = txJson.data ?? [];
      const reportData = reportJson.data;

      // Today total
      const todayStr = new Date().toISOString().split("T")[0];
      const todayTotal = transactions
        .filter((t) => t.date.split("T")[0] === todayStr)
        .reduce((s, t) => s + t.amount, 0);

      // 7-day chart data
      const last7 = getLast7Days();
      const weeklyData: DailySpending[] = last7.map((dateStr) => ({
        date: new Date(dateStr).toLocaleDateString("en-US", { weekday: "short", day: "numeric" }),
        amount: transactions
          .filter((t) => t.date.split("T")[0] === dateStr)
          .reduce((s, t) => s + t.amount, 0),
      }));

      // Category pie data
      const catMap = new Map<string, CategorySpending>();
      const monthTotal = budgetData?.stats?.totalExpenses ?? 0;
      for (const t of transactions) {
        const catName = t.category?.name ?? "Others";
        const existing = catMap.get(catName);
        if (existing) {
          existing.amount += t.amount;
        } else {
          catMap.set(catName, {
            name: catName,
            amount: t.amount,
            percentage: 0,
            color: t.category?.color ?? "#BFD1F4",
            icon: t.category?.icon ?? "Package",
          });
        }
      }
      const categoryData = Array.from(catMap.values()).map((c) => ({
        ...c,
        percentage: monthTotal > 0 ? (c.amount / monthTotal) * 100 : 0,
      }));

      setData({
        user: user ?? null,
        budgetStats: budgetData?.stats ?? { budget: 0, totalExpenses: 0, remaining: 0, percentage: 0 },
        todayTotal,
        monthTotal: budgetData?.stats?.totalExpenses ?? 0,
        weeklyData,
        categoryData,
        monthlyData: reportData?.chartData ?? [],
        recentTransactions: transactions,
      });
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  }, [chartFilter]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this transaction?")) return;
    const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Transaction deleted");
      fetchAll();
    } else {
      toast.error("Failed to delete transaction");
    }
  };

  const handleEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setEditOpen(true);
  };

  return (
    <div className="min-h-screen">
      <TopBar title="Dashboard" />

      <div className="p-6 max-w-5xl mx-auto space-y-5">
        {/* Greeting */}
        <GreetingCard username={data.user?.username ?? "there"} />

        {/* KPI Cards */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: "Today's Spending", value: data.todayTotal, icon: <Wallet size={28} className="mx-auto text-pink" />, color: "from-pink/20 to-pink/5" },
            { label: "This Month", value: data.monthTotal, icon: <Calendar size={28} className="mx-auto text-sky-dark" />, color: "from-sky/30 to-sky/5" },
          ].map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              className={`rounded-3xl p-4 bg-gradient-to-br ${kpi.color} border border-white/50 dark:border-white/10`}
            >
              <div className="mb-2">{kpi.icon}</div>
              <p className="text-plum/60 dark:text-white/50 text-xs font-semibold">{kpi.label}</p>
              <p className="font-poppins font-bold text-plum dark:text-white text-lg mt-1">
                {formatCurrency(kpi.value, currency)}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Budget Card */}
        <BudgetCard
          stats={data.budgetStats}
          currency={currency}
          onEditBudget={() => setBudgetOpen(true)}
        />

        {/* 7-day chart */}
        <SpendingChart data={data.weeklyData} currency={currency} />

        {/* Pie Chart + Bar Chart side by side on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <PieChartCard data={data.categoryData} currency={currency} />
          <MonthlyBarChart
            data={data.monthlyData}
            currency={currency}
            onFilterChange={setChartFilter}
          />
        </div>

        {/* Recent Transactions */}
        <RecentTransactions
          transactions={data.recentTransactions}
          currency={currency}
          onAdd={() => setAddOpen(true)}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* FAB */}
      <FloatingActionButton onClick={() => setAddOpen(true)} />

      {/* Modals */}
      <AddExpenseModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSuccess={fetchAll}
      />
      <EditExpenseModal
        open={editOpen}
        transaction={editingTransaction}
        onClose={() => { setEditOpen(false); setEditingTransaction(null); }}
        onSuccess={fetchAll}
      />
      <EditBudgetModal
        open={budgetOpen}
        currentBudget={data.budgetStats.budget}
        currency={currency}
        onClose={() => setBudgetOpen(false)}
        onSuccess={fetchAll}
      />
    </div>
  );
}
