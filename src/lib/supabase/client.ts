import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  const isValidUrl = supabaseUrl.startsWith("http") && !supabaseUrl.includes("your_supabase_project_url_here");

  return createBrowserClient(
    isValidUrl ? supabaseUrl : "https://placeholder.supabase.co",
    supabaseKey || "placeholder"
  );
}
