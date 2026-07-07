"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Pencil, Trash2, Plus } from "lucide-react";
import { Transaction } from "@/types";
import { formatCurrency, formatDate, truncate } from "@/lib/utils";
import { CategoryIcon } from "@/components/shared/CategoryIcon";

interface RecentTransactionsProps {
  transactions: Transaction[];
  currency?: string;
  onAdd: () => void;
  onEdit: (t: Transaction) => void;
  onDelete: (id: string) => void;
}

export function RecentTransactions({
  transactions,
  currency = "IDR",
  onAdd,
  onEdit,
  onDelete,
}: RecentTransactionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.6 }}
      className="card-bloom"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-poppins font-bold text-plum dark:text-white text-base">
          Recent Transactions
        </h3>
        <button
          id="add-transaction-btn"
          onClick={onAdd}
          className="flex items-center gap-1.5 text-sm font-semibold text-pink hover:text-pink-dark transition-colors px-3 py-1.5 rounded-xl hover:bg-pink/10"
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <span className="text-4xl mb-3">🌱</span>
          <p className="text-plum/50 dark:text-white/40 text-sm">
            No transactions yet. Add your first expense!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {transactions.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2, delay: i * 0.05 }}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-pink/5 dark:hover:bg-white/5 transition-colors group"
              >
                <CategoryIcon categoryName={t.category?.name ?? "Others"} size="md" />

                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-plum dark:text-white text-sm">
                    {t.category?.name ?? "Others"}
                  </p>
                  <p className="text-plum/50 dark:text-white/40 text-xs truncate">
                    {t.description ? truncate(t.description, 35) : formatDate(t.date)}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="font-poppins font-bold text-pink text-sm">
                    -{formatCurrency(t.amount, currency)}
                  </p>
                  <p className="text-plum/40 dark:text-white/30 text-xs">{formatDate(t.date)}</p>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(t)}
                    className="p-1.5 rounded-xl text-plum/40 hover:text-pink hover:bg-pink/10 transition-all"
                    aria-label="Edit transaction"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => onDelete(t.id)}
                    className="p-1.5 rounded-xl text-plum/40 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                    aria-label="Delete transaction"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
