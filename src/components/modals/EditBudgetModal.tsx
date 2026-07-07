"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { budgetSchema, BudgetInput } from "@/lib/validators";
import { formatCurrency } from "@/lib/utils";

interface EditBudgetModalProps {
  open: boolean;
  currentBudget: number;
  currency?: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function EditBudgetModal({ open, currentBudget, currency = "IDR", onClose, onSuccess }: EditBudgetModalProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<BudgetInput>({ resolver: zodResolver(budgetSchema) as any });

  useEffect(() => {
    if (open) reset({ amount: currentBudget });
  }, [open, currentBudget, reset]);

  const onSubmit = async (data: BudgetInput) => {
    try {
      const res = await fetch("/api/budgets", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: data.amount }),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error ?? "Failed to update budget"); return; }
      toast.success("Budget updated!");
      onSuccess();
      onClose();
    } catch {
      toast.error("Something went wrong.");
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-sm bg-white dark:bg-[#2d1e28] rounded-3xl shadow-card p-6 z-10"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-poppins font-bold text-plum dark:text-white text-xl">Edit Budget</h2>
                <p className="text-plum/50 dark:text-white/40 text-xs mt-0.5">
                  Current: {formatCurrency(currentBudget, currency)}
                </p>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl text-plum/40 hover:bg-pink/10 transition-all" aria-label="Close">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="budget-amount">
                  Monthly Budget Amount
                </label>
                <input
                  id="budget-amount"
                  type="number"
                  step="any"
                  placeholder="e.g. 1000000"
                  className="input-bloom text-lg font-poppins font-bold"
                  {...register("amount", { valueAsNumber: true })}
                />
                {errors.amount && <p className="text-red-400 text-xs">{errors.amount.message}</p>}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
                <button id="budget-submit" type="submit" disabled={isSubmitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save Budget"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
