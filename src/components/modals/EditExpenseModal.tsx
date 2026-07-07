"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { transactionSchema, TransactionInput } from "@/lib/validators";
import { Category, Transaction } from "@/types";

interface EditExpenseModalProps {
  open: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditExpenseModal({ open, transaction, onClose, onSuccess }: EditExpenseModalProps) {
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
    if (transaction && open) {
      reset({
        amount: transaction.amount,
        categoryId: transaction.categoryId,
        description: transaction.description ?? "",
        date: transaction.date.split("T")[0],
      });
    }
  }, [transaction, open, reset]);

  const onSubmit = async (data: TransactionInput) => {
    if (!transaction) return;
    setIsLoading(true);
    try {
      const res = await fetch(`/api/transactions/${transaction.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to update expense");
        return;
      }

      toast.success("Expense updated!");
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
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full md:max-w-md bg-white dark:bg-[#2d1e28] rounded-t-3xl md:rounded-3xl shadow-card p-6 z-10"
          >
            <div className="w-10 h-1 bg-pink/30 rounded-full mx-auto mb-6 md:hidden" />
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-poppins font-bold text-plum dark:text-white text-xl">Edit Expense</h2>
              <button onClick={onClose} className="p-2 rounded-xl text-plum/40 hover:bg-pink/10 transition-all" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="edit-amount">Amount</label>
                <input id="edit-amount" type="number" step="any" className="input-bloom" {...register("amount", { valueAsNumber: true })} />
                {errors.amount && <p className="text-red-400 text-xs">{errors.amount.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="edit-category">Category</label>
                <select id="edit-category" className="input-bloom" {...register("categoryId")}>
                  <option value="" className="bg-white dark:bg-[#2d1e28] text-plum dark:text-white">Select category...</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id} className="bg-white dark:bg-[#2d1e28] text-plum dark:text-white">{c.name}</option>
                  ))}
                </select>
                {errors.categoryId && <p className="text-red-400 text-xs">{errors.categoryId.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="edit-date">Date</label>
                <input id="edit-date" type="date" className="input-bloom" {...register("date")} />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="edit-description">Description</label>
                <input id="edit-description" type="text" className="input-bloom" {...register("description")} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
                <button id="edit-expense-submit" type="submit" disabled={isLoading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {isLoading ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
