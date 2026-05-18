import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Hardcoded publishable credentials for the external PolicyFlow Supabase project.
// Anon keys are safe to commit.
const SUPABASE_URL = 'https://gomplpmzkfacwpvfeqcz.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdvbXBscG16a2ZhY3dwdmZlcWN6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjkwNjA5OTYsImV4cCI6MjA4NDYzNjk5Nn0.IVsOgaZd1PTMcJFcvYZwzePpVTOYqXv3PJq0kStHfCk';

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    persistSession: true,
    autoRefreshToken: true,
  },
});
