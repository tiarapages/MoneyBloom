"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Flower2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { registerSchema, RegisterInput } from "@/lib/validators";

const isSupabaseConfigured =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_URL.startsWith("http") &&
  !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("your_supabase_project_url_here");

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterInput) => {
    setIsLoading(true);
    try {
      const supabase = createClient();
      const { data: authData, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            username: data.username,
          },
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      if (authData.user) {
        // Create user in our DB
        await fetch("/api/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            supabaseId: authData.user.id,
            username: data.username,
            email: data.email,
          }),
        });

        toast.success("Welcome to MoneyBloom!");
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Logo */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <div className="text-pink p-1 bg-pink/10 rounded-xl">
            <Flower2 size={36} />
          </div>
          <h1 className="text-3xl font-poppins font-bold text-gradient">
            MoneyBloom
          </h1>
        </div>
        <p className="text-plum/60 font-nunito">Start your journey today!</p>
      </div>

      {!isSupabaseConfigured && (
        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-400 p-4 mb-6 rounded-r-xl shadow-sm">
          <h3 className="text-red-800 dark:text-red-200 font-bold font-poppins text-sm mb-1 flex items-center gap-1.5">
            <AlertTriangle size={16} /> Supabase Not Configured
          </h3>
          <p className="text-red-600 dark:text-red-300 text-xs">
            Please add your Supabase URL and Anon Key to <code className="bg-white/50 dark:bg-black/20 px-1 rounded">.env.local</code>. Check the <a href="file:///C:/Users/lenovo/.gemini/antigravity-ide/brain/4c4cdafe-0a4d-4c00-9095-fc2286d1e198/walkthrough.md" className="underline font-semibold">Deployment Guide</a> for instructions.
          </p>
        </div>
      )}

      <div className="card-bloom space-y-6">
        <div>
          <h2 className="text-2xl font-poppins font-bold text-plum">Get started</h2>
          <p className="text-plum/60 text-sm mt-1">Fill in your details to create an account</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Username */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-plum" htmlFor="register-username">
              Username
            </label>
            <input
              id="register-username"
              type="text"
              autoComplete="username"
              placeholder="your_name"
              className="input-bloom"
              {...register("username")}
            />
            {errors.username && (
              <p className="text-red-400 text-xs">{errors.username.message}</p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-plum" htmlFor="register-email">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="input-bloom"
              {...register("email")}
            />
            {errors.email && (
              <p className="text-red-400 text-xs">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-plum" htmlFor="register-password">
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                className="input-bloom pr-12"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-plum/40 hover:text-plum transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 text-xs">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-plum" htmlFor="register-confirm-password">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Repeat your password"
                className="input-bloom pr-12"
                {...register("confirmPassword")}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-plum/40 hover:text-plum transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-400 text-xs">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Submit */}
          <button
            id="register-submit"
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>

        <div className="text-center text-sm text-plum/60">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-pink font-semibold hover:text-pink-dark transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
