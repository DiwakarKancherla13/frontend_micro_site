import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://lfaysqgjlooqbemvxrtx.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxmYXlzcWdqbG9vcWJlbXZ4cnR4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk2ODM1OTAsImV4cCI6MjA4NTI1OTU5MH0.sWsy7cecUfkRI1YSFkNjbMsySr7syrgP4WZWU15RYbM";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  },
});

export const SUPABASE_URL_CONST = SUPABASE_URL;
export const SUPABASE_PUBLISHABLE_KEY_CONST = SUPABASE_PUBLISHABLE_KEY;
