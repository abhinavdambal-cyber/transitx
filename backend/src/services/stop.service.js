import { supabase } from '../config/supabase.js';

/**
 * Fetches all bus stops ordered by ID.
 * @returns {Promise<Array<{id: number, stop_name: string, latitude: number, longitude: number}>>}
 */
export async function getAllStops() {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data, error } = await supabase
    .from('stops')
    .select('id, stop_name, latitude, longitude')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Database query failed');
  }

  return data ?? [];
}
