import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Hardcoded public anon credentials for the external Proctor Supabase project.
// These are publishable keys, safe to commit.
const SUPABASE_URL = "https://iondenhsskwrvzzkhgnp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvbmRlbmhzc2t3cnZ6emtoZ25wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkxNzExNjksImV4cCI6MjA4NDc0NzE2OX0.06_b0HWSUUXwHZkynWCDduEwwU_SFYNTGlH0mjU4y1k";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  },
});
