import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = "https://uonzbqfvxhzpghboizve.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVvbnpicWZ2eGh6cGdoYm9penZlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5MzIzNTEsImV4cCI6MjA4MzUwODM1MX0.IzcImMRBunLDBPoO_FqsHA0Gma7Xg3N_N1-L2c6_dv8";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
