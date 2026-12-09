import { supabase } from '../config/supabase.js';

/**
 * Fetches all active alerts ordered by newest first.
 * @returns {Promise<Array<object>>}
 */
export async function getActiveAlerts() {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data, error } = await supabase
    .from('alerts')
    .select('id, bus_id, route_id, alert_type, message, created_at, is_active')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message || 'Database query failed');
  }

  return data ?? [];
}
