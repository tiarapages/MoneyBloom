"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

interface FloatingActionButtonProps {
  onClick: () => void;
}

export function FloatingActionButton({ onClick }: FloatingActionButtonProps) {
  return (
    <motion.button
      id="fab-add-expense"
      onClick={onClick}
      className="fixed bottom-24 right-6 z-40 w-14 h-14 rounded-full gradient-bloom text-white shadow-bloom flex items-center justify-center md:bottom-8"
      whileHover={{ scale: 1.1, rotate: 45 }}
      whileTap={{ scale: 0.95 }}
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      aria-label="Add expense"
    >
      <Plus size={24} strokeWidth={2.5} />
    </motion.button>
  );
}
