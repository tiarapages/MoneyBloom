import type { Metadata } from "next";
import { Poppins, Nunito } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MoneyBloom — Personal Finance",
    template: "%s | MoneyBloom",
  },
  description:
    "MoneyBloom helps you track your daily finances in a beautiful, simple, and intuitive way. Manage your budget, expenses, and financial goals with a cheerful floral interface.",
  keywords: ["personal finance", "budget tracker", "expense manager", "money management"],
  authors: [{ name: "MoneyBloom" }],
  openGraph: {
    title: "MoneyBloom — Personal Finance",
    description: "Track your daily finances beautifully with MoneyBloom.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={
        {
          "--font-poppins": poppins.style.fontFamily,
          "--font-nunito": nunito.style.fontFamily,
          "--font-sans": nunito.style.fontFamily,
        } as React.CSSProperties
      }
    >
      <body className={`${poppins.variable} ${nunito.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
