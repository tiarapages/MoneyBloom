"use client";

import { Bell, BellDot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Notification } from "@/types";
import { formatDate } from "@/lib/utils";

interface TopBarProps {
  title: string;
}

export function TopBar({ title }: TopBarProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setNotifications(d.data ?? []));
  }, []);

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH", body: JSON.stringify({}) });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const typeColors: Record<string, string> = {
    info: "bg-sky/20 text-sky-600",
    warning: "bg-sun/30 text-yellow-700",
    danger: "bg-red-100 text-red-600",
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-white/80 dark:bg-plum/20 backdrop-blur-lg border-b border-pink/10 dark:border-pink/20">
      <h2 className="text-lg font-poppins font-bold text-plum dark:text-white">{title}</h2>

      <div className="flex items-center gap-3">


        {/* Notification Bell */}
        <div className="relative">
          <motion.button
            id="notification-bell"
            onClick={() => setOpen(!open)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative p-2 rounded-xl bg-pink/10 hover:bg-pink/20 transition-colors"
            aria-label="Notifications"
          >
            {unread > 0 ? (
              <>
                <BellDot size={18} className="text-pink" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-pink text-white text-[10px] flex items-center justify-center font-bold">
                  {unread > 9 ? "9+" : unread}
                </span>
              </>
            ) : (
              <Bell size={18} className="text-plum/60 dark:text-white/60" />
            )}
          </motion.button>

          <AnimatePresence>
            {open && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-80 bg-white dark:bg-plum/80 rounded-3xl shadow-card border border-pink/10 z-20 overflow-hidden"
                >
                  <div className="flex items-center justify-between p-4 border-b border-pink/10">
                    <h3 className="font-poppins font-bold text-plum dark:text-white text-sm">
                      Notifications {unread > 0 && <span className="text-pink">({unread})</span>}
                    </h3>
                    {unread > 0 && (
                      <button onClick={markAllRead} className="text-xs text-pink hover:text-pink-dark font-semibold">
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-plum/40 dark:text-white/30 text-sm">
                        No notifications yet 🌸
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-4 border-b border-pink/5 ${!n.read ? "bg-pink/5 dark:bg-pink/10" : ""}`}
                        >
                          <div className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold mb-1 ${typeColors[n.type] ?? typeColors.info}`}>
                            {n.type.toUpperCase()}
                          </div>
                          <p className="text-sm text-plum dark:text-white/80">{n.message}</p>
                          <p className="text-[10px] text-plum/40 dark:text-white/30 mt-1">{formatDate(n.createdAt)}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
