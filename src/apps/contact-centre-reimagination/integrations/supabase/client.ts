import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

// Hardcoded publishable credentials for the external Agent Assist Supabase project.
// Anon keys are safe to commit.
const SUPABASE_URL = "https://oracykspwrrbjclzrwfr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9yYWN5a3Nwd3JyYmpjbHpyd2ZyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MTYyNDcsImV4cCI6MjA4NjE5MjI0N30.jBp_hIchYDvAlI_xts0lCZR-I5BYtvYJNLDMHvQTh0k";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: typeof window !== "undefined" ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  },
});
