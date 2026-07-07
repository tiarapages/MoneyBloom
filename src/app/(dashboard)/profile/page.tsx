"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2, Camera, User as UserIcon, Wallet, BarChart, Receipt } from "lucide-react";
import { toast } from "sonner";
import { TopBar } from "@/components/layout/TopBar";
import { profileSchema, ProfileInput } from "@/lib/validators";
import { formatCurrency, formatDate } from "@/lib/utils";
import { User } from "@/types";

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [budgetStats, setBudgetStats] = useState({ budget: 0, totalExpenses: 0 });
  const [txCount, setTxCount] = useState(0);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then(r => r.json()),
      fetch("/api/budgets").then(r => r.json()),
      fetch("/api/transactions?limit=1").then(r => r.json()),
    ]).then(([profileJson, budgetJson, txJson]) => {
      const u = profileJson.data;
      setUser(u);
      setBudgetStats(budgetJson.data?.stats ?? { budget: 0, totalExpenses: 0 });
      setTxCount(txJson.total ?? 0);
      if (u) reset({ username: u.username, email: u.email });
    });
  }, [reset]);

  const onSubmit = async (data: ProfileInput) => {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: data.username }),
    });
    if (res.ok) {
      toast.success("Profile updated!");
      setUser(prev => prev ? { ...prev, username: data.username } : null);
    }
    else { toast.error("Failed to update profile"); }
  };

  const currency = user?.currency ?? "IDR";

  return (
    <div className="min-h-screen">
      <TopBar title="Profile" />
      <div className="p-6 max-w-2xl mx-auto space-y-5">

        {/* Avatar + Name */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="card-bloom text-center">
          <div className="relative inline-block mb-4">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-pink to-poppy flex items-center justify-center text-white text-4xl font-poppins font-bold shadow-bloom mx-auto">
              {user?.username?.[0]?.toUpperCase() ?? <UserIcon size={40} />}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-sage rounded-xl flex items-center justify-center shadow-md cursor-pointer hover:bg-sage-dark transition-colors">
              <Camera size={14} className="text-white" />
            </div>
          </div>
          <h2 className="font-poppins font-bold text-2xl text-plum dark:text-white">{user?.username ?? "..."}</h2>
          <p className="text-plum/50 dark:text-white/40 text-sm">{user?.email}</p>
          {user?.createdAt && (
            <p className="text-xs text-plum/30 dark:text-white/20 mt-1">
              Member since {formatDate(user.createdAt)}
            </p>
          )}
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Monthly Budget", value: formatCurrency(budgetStats.budget, currency), icon: <Wallet size={28} className="mx-auto text-pink" />, color: "from-pink/20 to-pink/5" },
            { label: "Total Spent", value: formatCurrency(budgetStats.totalExpenses, currency), icon: <BarChart size={28} className="mx-auto text-poppy" />, color: "from-poppy/20 to-poppy/5" },
            { label: "Transactions", value: String(txCount), icon: <Receipt size={28} className="mx-auto text-sage-dark" />, color: "from-sage/20 to-sage/5" },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.1 }}
              className={`rounded-3xl p-4 bg-gradient-to-br ${s.color} border border-white/50 dark:border-white/10 text-center`}
            >
              <div className="mb-2">{s.icon}</div>
              <p className="font-poppins font-bold text-plum dark:text-white text-sm">{s.value}</p>
              <p className="text-xs text-plum/50 dark:text-white/40">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Edit Form */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card-bloom">
          <h3 className="font-poppins font-bold text-plum dark:text-white text-base mb-4">Edit Profile</h3>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="profile-username">Username</label>
              <input id="profile-username" type="text" className="input-bloom" {...register("username")} />
              {errors.username && <p className="text-red-400 text-xs">{errors.username.message}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-plum dark:text-white/80" htmlFor="profile-email">Email</label>
              <input id="profile-email" type="email" className="input-bloom opacity-60 cursor-not-allowed" {...register("email")} readOnly />
              <p className="text-xs text-plum/40 dark:text-white/30">Email cannot be changed here</p>
            </div>
            <button id="profile-save" type="submit" disabled={isSubmitting} className="btn-primary flex items-center justify-center gap-2">
              {isSubmitting ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save Changes"}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
