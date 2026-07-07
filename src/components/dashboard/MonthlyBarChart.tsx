"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MonthlySpending } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface MonthlyBarChartProps {
  data: MonthlySpending[];
  currency?: string;
  onFilterChange?: (filter: "weekly" | "monthly" | "yearly") => void;
}

const FILTERS = [
  { key: "weekly" as const, label: "Weekly" },
  { key: "monthly" as const, label: "Monthly" },
  { key: "yearly" as const, label: "Yearly" },
];

const CustomTooltip = ({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  currency: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-plum/80 rounded-2xl shadow-card border border-pink/10 px-4 py-3">
        <p className="text-plum/60 dark:text-white/60 text-xs mb-1">{label}</p>
        <p className="font-poppins font-bold text-pink text-sm">
          {formatCurrency(payload[0].value, currency)}
        </p>
      </div>
    );
  }
  return null;
};

export function MonthlyBarChart({ data, currency = "IDR", onFilterChange }: MonthlyBarChartProps) {
  const [activeFilter, setActiveFilter] = useState<"weekly" | "monthly" | "yearly">("monthly");

  const handleFilter = (filter: "weekly" | "monthly" | "yearly") => {
    setActiveFilter(filter);
    onFilterChange?.(filter);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.5 }}
      className="card-bloom"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-poppins font-bold text-plum dark:text-white text-base">
          Spending Overview
        </h3>
        <div className="flex items-center gap-1 bg-pink/10 dark:bg-white/10 rounded-xl p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              id={`chart-filter-${f.key}`}
              onClick={() => handleFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                activeFilter === f.key
                  ? "bg-pink text-white shadow-sm"
                  : "text-plum/60 dark:text-white/50 hover:text-plum dark:hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeFilter}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          className="h-52"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#DA74A3" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#BFD1F4" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#DA74A315" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--fg)", fontSize: 11, fontFamily: "Nunito" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--fg)", fontSize: 10, fontFamily: "Nunito" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)
                }
              />
              <Tooltip content={<CustomTooltip currency={currency} />} />
              <Bar
                dataKey="amount"
                fill="url(#barGradient)"
                radius={[8, 8, 0, 0]}
                maxBarSize={40}
              />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
