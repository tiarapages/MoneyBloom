"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Download, FileText, Sheet, FileDown, Banknote, Trophy, CalendarDays, Wallet } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TopBar } from "@/components/layout/TopBar";
import { CategoryIcon } from "@/components/shared/CategoryIcon";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";



interface ReportData {
  totalExpenses: number;
  highestCategory: string;
  averageDaily: number;
  budgetRemaining: number;
  transactions: {
    id: string;
    amount: number;
    description?: string | null;
    date: string;
    category: { name: string; icon: string; color: string };
  }[];
  categoryBreakdown: { name: string; amount: number; color: string }[];
  chartData: { label: string; amount: number }[];
}

export default function ReportsPage() {
  const currentMonthName = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });
  const [chartType, setChartType] = useState<"weekly" | "monthly" | "yearly">("monthly");
  const [data, setData] = useState<ReportData | null>(null);
  const currency = "IDR";

  const fetchReport = useCallback(async () => {
    const url = `/api/reports?filter=month&chartType=${chartType}`;
    const res = await fetch(url, { cache: "no-store" });
    const json = await res.json();
    setData(json.data ?? null);
  }, [chartType]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const exportCSV = () => {
    if (!data) return;
    const rows = [
      ["Date", "Category", "Description", "Amount"],
      ...data.transactions.map((t) => [formatDate(t.date), t.category.name, t.description ?? "", t.amount.toString()]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "moneybloom-report.csv"; a.click();
    toast.success("CSV exported!");
  };

  const exportJSON = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data.transactions, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "moneybloom-report.json"; a.click();
    toast.success("JSON exported!");
  };

  const exportPDF = async () => {
    if (!data) return;
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF();
      doc.setFontSize(20);
      doc.text("MoneyBloom Report", 14, 20);
      doc.setFontSize(12);
      doc.text(`Total Expenses: ${formatCurrency(data.totalExpenses, currency)}`, 14, 32);
      doc.text(`Highest Category: ${data.highestCategory}`, 14, 40);
      doc.text(`Average Daily: ${formatCurrency(data.averageDaily, currency)}`, 14, 48);
      autoTable(doc, {
        startY: 58,
        head: [["Date", "Category", "Description", "Amount"]],
        body: data.transactions.map((t) => [formatDate(t.date), t.category.name, t.description ?? "", formatCurrency(t.amount, currency)]),
        headStyles: { fillColor: [218, 116, 163] },
      });
      doc.save("moneybloom-report.pdf");
      toast.success("PDF exported!");
    } catch {
      toast.error("PDF export failed");
    }
  };

  return (
    <div className="min-h-screen">
      <TopBar title="Reports" />
      <div className="p-6 max-w-4xl mx-auto space-y-5">
        <div className="text-center mb-6">
          <p className="text-plum/60 dark:text-white/50 text-sm font-semibold">Monthly Report for</p>
          <h2 className="font-poppins font-bold text-2xl text-plum dark:text-white">{currentMonthName}</h2>
          <p className="text-plum/40 dark:text-white/40 text-xs mt-1">Automatically resets every 1st of the month</p>
        </div>



        {/* KPI Summary */}
        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Expenses", value: formatCurrency(data.totalExpenses, currency), icon: <Banknote size={28} className="mx-auto text-pink" />, color: "from-pink/20 to-pink/5" },
              { label: "Highest Category", value: data.highestCategory, icon: <Trophy size={28} className="mx-auto text-sun-dark" />, color: "from-sun/30 to-sun/5" },
              { label: "Avg Daily", value: formatCurrency(data.averageDaily, currency), icon: <CalendarDays size={28} className="mx-auto text-sage-dark" />, color: "from-sage/20 to-sage/5" },
              { label: "Budget Left", value: formatCurrency(data.budgetRemaining, currency), icon: <Wallet size={28} className="mx-auto text-sky-dark" />, color: "from-sky/30 to-sky/5" },
            ].map((kpi, i) => (
              <motion.div
                key={kpi.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className={`rounded-3xl p-4 bg-gradient-to-br ${kpi.color} border border-white/50 dark:border-white/10`}
              >
                <div className="mb-2">{kpi.icon}</div>
                <p className="text-plum/60 dark:text-white/50 text-xs font-semibold">{kpi.label}</p>
                <p className="font-poppins font-bold text-plum dark:text-white text-sm mt-1 truncate">{kpi.value}</p>
              </motion.div>
            ))}
          </div>
        )}

        {/* Chart */}
        {data && data.chartData.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-bloom">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-poppins font-bold text-plum dark:text-white">Spending Chart</h3>
              <div className="flex gap-1 bg-pink/10 rounded-xl p-1">
                {(["weekly","monthly","yearly"] as const).map((t) => (
                  <button key={t} onClick={() => setChartType(t)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${chartType === t ? "bg-pink text-white" : "text-plum/60 dark:text-white/40"}`}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DA74A315" vertical={false} />
                  <XAxis dataKey="label" tick={{ fill: "var(--fg)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "var(--fg)", fontSize: 10 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <Tooltip formatter={(v: any) => formatCurrency(Number(v), currency)} />
                  <Bar dataKey="amount" fill="#DA74A3" radius={[8,8,0,0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* Export Buttons */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-bloom">
          <h3 className="font-poppins font-bold text-plum dark:text-white mb-4">Export Report</h3>
          <div className="flex flex-wrap gap-3">
            <button id="export-pdf" onClick={exportPDF} className="flex items-center gap-2 px-4 py-2.5 bg-pink text-white rounded-xl text-sm font-semibold hover:bg-pink-dark transition-colors shadow-bloom">
              <FileText size={16} /> PDF
            </button>
            <button id="export-csv" onClick={exportCSV} className="flex items-center gap-2 px-4 py-2.5 bg-sage text-plum rounded-xl text-sm font-semibold hover:bg-sage-dark transition-colors">
              <FileDown size={16} /> CSV
            </button>
            <button id="export-json" onClick={exportJSON} className="flex items-center gap-2 px-4 py-2.5 bg-sky text-plum rounded-xl text-sm font-semibold hover:bg-sky-dark transition-colors">
              <Download size={16} /> JSON
            </button>
          </div>
        </motion.div>

        {/* Transaction List */}
        {data && data.transactions.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-bloom">
            <h3 className="font-poppins font-bold text-plum dark:text-white mb-4">Transactions</h3>
            <div className="space-y-2">
              {data.transactions.map((t) => (
                <div key={t.id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-pink/5 transition-colors">
                  <CategoryIcon categoryName={t.category?.name ?? "Others"} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-plum dark:text-white text-sm">{t.category?.name}</p>
                    {t.description && <p className="text-xs text-plum/50 dark:text-white/40 truncate">{t.description}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-poppins font-bold text-pink text-sm">-{formatCurrency(t.amount, currency)}</p>
                    <p className="text-xs text-plum/40 dark:text-white/30">{formatDate(t.date)}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
