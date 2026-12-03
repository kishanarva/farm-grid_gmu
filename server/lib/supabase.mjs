import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  'https://hlsbwilfmqltjrlfeqak.supabase.co';

export const SUPABASE_ANON_KEY =
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_SbSZHjgxk4Wfr6-g92w-mg_AMW1ICJl';

export const supabasePublic = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/**
 * Creates a request-scoped Supabase client forwarding the caller's JWT
 * so PostgreSQL Row Level Security (RLS) applies accurately for their role.
 */
export function createUserSupabaseClient(accessToken) {
  if (!accessToken) return supabasePublic;
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}

