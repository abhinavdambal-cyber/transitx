import { createClient } from '@supabase/supabase-js';

const rawSupabaseUrl = process.env.SUPABASE_URL?.trim();
// Normalize in case a REST endpoint URL (e.g. https://<ref>.supabase.co/rest/v1/) was provided.
const supabaseUrl = rawSupabaseUrl?.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
const supabaseKey = (process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY)?.trim();
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY?.trim();

if (!supabaseUrl || !supabaseKey) {
  console.warn(
    'Warning: SUPABASE_URL and SUPABASE_KEY environment variables must be set to connect to Supabase.'
  );
}

if (!supabaseUrl || !supabaseSecretKey) {
  console.warn(
    'Warning: SUPABASE_SECRET_KEY is not set; server-side simulation writes will be disabled.'
  );
}

/**
 * Shared publishable-key Supabase client for read operations.
 * Null when required credentials are missing so non-DB endpoints remain available.
 */
export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

/**
 * Server-side secret-key Supabase client for privileged writes (never expose to frontend).
 */
export const supabaseAdmin =
  supabaseUrl && supabaseSecretKey
    ? createClient(supabaseUrl, supabaseSecretKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      })
    : null;

export default supabase;
