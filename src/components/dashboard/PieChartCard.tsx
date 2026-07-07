"use client";

import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CategorySpending } from "@/types";
import { formatCurrency } from "@/lib/utils";

interface PieChartCardProps {
  data: CategorySpending[];
  currency?: string;
}

const CustomTooltip = ({
  active,
  payload,
  currency,
}: {
  active?: boolean;
  payload?: { name: string; value: number; payload: CategorySpending }[];
  currency: string;
}) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div className="bg-white dark:bg-plum/80 rounded-2xl shadow-card border border-pink/10 px-4 py-3">
        <p className="font-poppins font-bold text-plum dark:text-white text-sm">
          {item.icon} {item.name}
        </p>
        <p className="text-pink font-semibold text-sm">{formatCurrency(item.amount, currency)}</p>
        <p className="text-plum/50 dark:text-white/40 text-xs">{item.percentage.toFixed(1)}%</p>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ data, currency }: { data: CategorySpending[]; currency: string }) => (
  <div className="grid grid-cols-2 gap-2 mt-4">
    {data.map((item) => (
      <div key={item.name} className="flex items-center gap-2">
        <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
        <span className="text-xs text-plum/70 dark:text-white/60 truncate">
          {item.icon} {item.name}
        </span>
        <span className="text-xs font-semibold text-plum dark:text-white ml-auto flex-shrink-0">
          {item.percentage.toFixed(0)}%
        </span>
      </div>
    ))}
  </div>
);

export function PieChartCard({ data, currency = "IDR" }: PieChartCardProps) {
  if (!data || data.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.4 }}
        className="card-bloom"
      >
        <h3 className="font-poppins font-bold text-plum dark:text-white text-base mb-4">
          Expenses by Category
        </h3>
        <div className="flex items-center justify-center h-40 text-plum/40 dark:text-white/30 text-sm">
          No transactions yet 🌸
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="card-bloom"
    >
      <h3 className="font-poppins font-bold text-plum dark:text-white text-base mb-4">
        Expenses by Category
      </h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={80}
              paddingAngle={3}
              dataKey="amount"
              animationBegin={0}
              animationDuration={800}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip currency={currency} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <CustomLegend data={data} currency={currency} />
    </motion.div>
  );
}
