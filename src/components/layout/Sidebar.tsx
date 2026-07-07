"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Calendar,
  BarChart3,
  List,
  User,
  Settings,
  LogOut,
  Flower2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/profile", label: "Profile", icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white dark:bg-plum/30 border-r border-pink/10 dark:border-pink/20 z-30 shadow-soft">
      {/* Logo */}
      <div className="p-6 border-b border-pink/10">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="text-pink p-1 bg-pink/10 rounded-xl">
            <Flower2 size={28} />
          </div>
          <div>
            <h1 className="text-xl font-poppins font-bold text-gradient">MoneyBloom</h1>
            <p className="text-xs text-plum/50 dark:text-white/40">Personal Finance</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
                isActive
                  ? "bg-pink text-white shadow-bloom"
                  : "text-plum/70 dark:text-white/60 hover:bg-pink/10 hover:text-plum dark:hover:text-white"
              }`}
            >
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Icon size={20} />
              </motion.div>
              <span className="font-semibold text-sm">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="ml-auto w-1.5 h-1.5 rounded-full bg-white"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-pink/10">
        <button
          id="sidebar-logout"
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-2xl text-plum/60 dark:text-white/50 hover:bg-red-50 hover:text-red-400 dark:hover:bg-red-900/20 transition-all duration-200 w-full"
        >
          <LogOut size={20} />
          <span className="font-semibold text-sm">Logout</span>
        </button>
      </div>

      {/* Decorative flower */}
      <div className="absolute bottom-20 right-4 text-pink opacity-10 animate-float pointer-events-none">
        <Flower2 size={48} />
      </div>
    </aside>
  );
}
