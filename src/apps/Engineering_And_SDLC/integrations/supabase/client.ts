import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const SUPABASE_URL = "https://kccwzvzntxmqhashuahp.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtjY3d6dnpudHhtcWhhc2h1YWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg3Nzk0NTksImV4cCI6MjA4NDM1NTQ1OX0.K1BU36ozFLK0UG0XWk2VvHJbAWi4bdDjh0rAQbz51zE";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { storage: localStorage, persistSession: true, autoRefreshToken: true },
});
