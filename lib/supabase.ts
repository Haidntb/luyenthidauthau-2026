import { createClient } from '@supabase/supabase-js';

// Optimized for Vite + Vercel deployment.
// Vercel injects environment variables during build time for Vite apps.
// We strictly use import.meta.env with VITE_ prefix.

// Safely access env vars using optional chaining to prevent crashes if import.meta.env is undefined
// We cast import.meta to any to avoid TypeScript issues with 'env' property
const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

// Only export client if keys exist, otherwise undefined (handled in App.tsx)
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;