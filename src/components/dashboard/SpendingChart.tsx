"use client";

import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DailySpending } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface SpendingChartProps {
  data: DailySpending[];
  currency?: string;
}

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

export function SpendingChart({ data, currency = "IDR" }: SpendingChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="card-bloom"
    >
      <h3 className="font-poppins font-bold text-plum dark:text-white text-base mb-4">
        Last 7 Days
      </h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#DA74A3" />
                <stop offset="100%" stopColor="#F88B53" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#DA74A315" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: "var(--fg)", fontSize: 11, fontFamily: "Nunito" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--fg)", fontSize: 10, fontFamily: "Nunito" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v)}
            />
            <Tooltip content={<CustomTooltip currency={currency} />} />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="url(#lineGradient)"
              strokeWidth={3}
              dot={{ fill: "#DA74A3", strokeWidth: 2, r: 4 }}
              activeDot={{ fill: "#DA74A3", r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
