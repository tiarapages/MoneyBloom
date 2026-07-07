import { z } from "zod";

const numberField = (fieldName = "Amount") =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? undefined : Number(v)),
    z.number({ message: `${fieldName} must be a number` }).positive(`${fieldName} must be positive`)
  );

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters")
      .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
    email: z.string().email("Please enter a valid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const transactionSchema = z.object({
  amount: numberField("Amount"),
  categoryId: z.string().min(1, "Please select a category"),
  description: z.string().max(200, "Description is too long").optional(),
  date: z.string().min(1, "Please select a date"),
});

export const budgetSchema = z.object({
  amount: numberField("Budget"),
});

export const profileSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters"),
  email: z.string().email("Please enter a valid email address"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
// Use explicit types so forms get proper typing
export type TransactionInput = {
  amount: number;
  categoryId: string;
  description?: string;
  date: string;
};
export type BudgetInput = { amount: number };
export type ProfileInput = z.infer<typeof profileSchema>;
