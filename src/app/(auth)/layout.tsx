import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center relative overflow-hidden">
      {/* Decorative floral blobs */}
      <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-pink/20 blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-sage/20 blur-3xl translate-x-1/3 translate-y-1/3" />
      <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full bg-sun/20 blur-2xl" />
      <div className="absolute top-1/3 right-1/4 w-32 h-32 rounded-full bg-sky/30 blur-2xl" />

      {/* Floating flowers */}
      <div className="absolute top-10 right-20 text-5xl animate-float opacity-40">🌸</div>
      <div className="absolute bottom-20 left-16 text-4xl animate-float opacity-30" style={{ animationDelay: "1s" }}>🌼</div>
      <div className="absolute top-1/3 right-10 text-3xl animate-float opacity-25" style={{ animationDelay: "2s" }}>🌺</div>
      <div className="absolute bottom-1/3 left-10 text-3xl animate-float opacity-20" style={{ animationDelay: "0.5s" }}>🌻</div>

      <div className="relative z-10 w-full max-w-md px-4">
        {children}
      </div>
    </div>
  );
}
