"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { transactionSchema, TransactionInput } from "@/lib/validators";
import { Category } from "@/types";

interface AddExpenseModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddExpenseModal({ open, onClose, onSuccess }: AddExpenseModalProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } = useForm<TransactionInput>({ resolver: zodResolver(transactionSchema) as any });

  useEffect(() => {
    if (open) {
      fetch("/api/categories", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setCategories(d.data ?? []));
    }
  }, [open]);

  useEffect(() => {
    if (!open) reset();
  }, [open, reset]);

  const onSubmit = async (data: TransactionInput) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to add expense");
        return;
      }

      toast.success("Expense added!");
      reset();
      onSuccess();
      onClose();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full md:max-w-md bg-white dark:bg-[#2d1e28] rounded-t-3xl md:rounded-3xl shadow-card p-6 z-10"
          >
            {/* Handle bar (mobile) */}
            <div className="w-10 h-1 bg-pink/30 rounded-full mx-auto mb-6 md:hidden" />

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-poppins font-bold text-plum dark:text-white text-xl">
                  Add Expense
                </h2>
                <p className="text-plum/50 dark:text-white/40 text-sm">Track your spending</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-plum/40 hover:text-plum hover:bg-pink/10 transition-all"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Amount */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="expense-amount">
                  Amount
                </label>
                <input
                  id="expense-amount"
                  type="number"
                  step="any"
                  placeholder="0"
                  className="input-bloom"
                  {...register("amount", { valueAsNumber: true })}
                />
                {errors.amount && <p className="text-red-400 text-xs">{errors.amount.message}</p>}
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="expense-category">
                  Category
                </label>
                <select
                  id="expense-category"
                  className="input-bloom"
                  {...register("categoryId")}
                >
                  <option value="" className="bg-white dark:bg-[#2d1e28] text-plum dark:text-white">Select category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white dark:bg-[#2d1e28] text-plum dark:text-white">
                      {c.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-red-400 text-xs">{errors.categoryId.message}</p>}
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="expense-date">
                  Date
                </label>
                <input
                  id="expense-date"
                  type="date"
                  className="input-bloom"
                  {...register("date")}
                />
                {errors.date && <p className="text-red-400 text-xs">{errors.date.message}</p>}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="expense-description">
                  Description <span className="text-plum/40 font-normal">(optional)</span>
                </label>
                <input
                  id="expense-description"
                  type="text"
                  placeholder="What did you spend on?"
                  className="input-bloom"
                  {...register("description")}
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost flex-1">
                  Cancel
                </button>
                <button
                  id="add-expense-submit"
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {isLoading ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save Expense"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
