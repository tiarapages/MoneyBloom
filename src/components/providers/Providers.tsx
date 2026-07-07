"use client";

import { ThemeProvider } from "next-themes";
import { NotificationProvider } from "./NotificationProvider";
import { ReactNode } from "react";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" enableSystem={false}>
      <NotificationProvider>
        {children}
        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            style: {
              fontFamily: "Nunito, sans-serif",
              borderRadius: "1rem",
            },
          }}
        />
      </NotificationProvider>
    </ThemeProvider>
  );
}
