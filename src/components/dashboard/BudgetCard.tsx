"use client";

import { motion } from "framer-motion";
import { formatCurrency, getBudgetStatus } from "@/lib/utils";
import { BudgetStats } from "@/types";
import { Pencil } from "lucide-react";

interface BudgetCardProps {
  stats: BudgetStats;
  currency?: string;
  onEditBudget: () => void;
}

const statusConfig = {
  safe: { bar: "bg-sage", label: "", bgBadge: "" },
  warning: { bar: "bg-sun", label: "80% used", bgBadge: "bg-sun/20 text-yellow-700" },
  danger: { bar: "bg-poppy", label: "90% used", bgBadge: "bg-orange-100 text-orange-700" },
  over: { bar: "bg-red-400", label: "Over budget!", bgBadge: "bg-red-100 text-red-600" },
};

export function BudgetCard({ stats, currency = "IDR", onEditBudget }: BudgetCardProps) {
  const status = getBudgetStatus(stats.percentage);
  const config = statusConfig[status];
  const clampedPct = Math.min(stats.percentage, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="card-bloom space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-poppins font-bold text-plum dark:text-white text-base">
            Monthly Budget
          </h3>
          <p className="text-plum/50 dark:text-white/40 text-xs mt-0.5">
            {new Date().toLocaleString("default", { month: "long", year: "numeric" })}
          </p>
        </div>
        <button
          id="edit-budget-btn"
          onClick={onEditBudget}
          className="flex items-center gap-1.5 text-sm font-semibold text-pink hover:text-pink-dark transition-colors px-3 py-1.5 rounded-xl hover:bg-pink/10"
        >
          <Pencil size={14} />
          Edit
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Budget", value: stats.budget, color: "text-plum dark:text-white" },
          { label: "Expenses", value: stats.totalExpenses, color: "text-pink" },
          { label: "Remaining", value: stats.remaining, color: stats.remaining < 0 ? "text-red-400" : "text-sage-dark" },
        ].map((item) => (
          <div key={item.label} className="text-center">
            <p className="text-plum/50 dark:text-white/40 text-xs mb-1">{item.label}</p>
            <p className={`font-poppins font-bold text-sm ${item.color}`}>
              {formatCurrency(item.value, currency)}
            </p>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-plum/50 dark:text-white/40">Progress</span>
          <span className="font-bold text-plum dark:text-white">
            {stats.percentage.toFixed(1)}%
          </span>
        </div>
        <div className="h-3 bg-pink/10 dark:bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${clampedPct}%` }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
            className={`h-full rounded-full ${config.bar}`}
          />
        </div>

        {config.label && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${config.bgBadge}`}
          >
            {config.label}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
