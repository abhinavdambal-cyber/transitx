import { supabase } from '../config/supabase.js';

const NO_TABLE_ERROR_CODES = new Set(['PGRST205', '42P01']);

/**
 * Performs a safe Supabase connectivity check without requiring any tables to exist.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export async function checkDatabase(_req, res) {
  if (!supabase) {
    return res.status(500).json({
      status: 'error',
      message:
        'Supabase client is not configured. Please set SUPABASE_URL and SUPABASE_KEY in .env.',
      timestamp: new Date().toISOString(),
    });
  }

  try {
    // Query a sentinel table name with GET so PostgREST returns a structured JSON
    // response verifying reachability, API key auth, and schema cache access.
    const { error } = await supabase
      .from('_db_connectivity_check')
      .select('*')
      .limit(1);

    if (error && !NO_TABLE_ERROR_CODES.has(error.code)) {
      return res.status(500).json({
        status: 'error',
        message: 'Supabase database connection failed',
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    }

    return res.status(200).json({
      status: 'ok',
      message: 'Supabase database connection successful',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Supabase database connection failed',
      error: err instanceof Error ? err.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
}
