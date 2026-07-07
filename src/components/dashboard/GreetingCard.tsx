"use client";

import { motion } from "framer-motion";
import { Flower2, Sun } from "lucide-react";
import { getGreeting, getTodayString } from "@/lib/utils";

interface GreetingCardProps {
  username: string;
}

export function GreetingCard({ username }: GreetingCardProps) {
  const greeting = getGreeting();
  const today = getTodayString();

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="relative overflow-hidden rounded-3xl p-6 gradient-bloom text-white shadow-bloom"
    >
      {/* Decorative circles */}
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/10" />
      <div className="absolute top-4 right-16 w-8 h-8 rounded-full bg-white/15" />

      {/* Floating flower */}
      <div className="absolute top-4 right-8 text-white animate-float opacity-80">
        <Sun size={40} />
      </div>

      <div className="relative z-10">
        <p className="text-white/80 text-sm font-nunito mb-1">{today}</p>
        <h2 className="text-2xl font-poppins font-bold flex items-center gap-2">
          {greeting}, {username}! <Flower2 size={24} />
        </h2>
        <p className="text-white/70 text-sm mt-1 font-nunito">
          Here&apos;s your financial overview today
        </p>
      </div>
    </motion.div>
  );
}
