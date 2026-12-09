import { supabase } from '../config/supabase.js';

/**
 * Fetches all transit routes ordered by ID.
 * @returns {Promise<Array<{id: number, route_name: string, start_point: string, end_point: string}>>}
 */
export async function getAllRoutes() {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data, error } = await supabase
    .from('routes')
    .select('id, route_name, start_point, end_point')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Database query failed');
  }

  return data ?? [];
}

/**
 * Fetches a single route and its ordered stops via route_stops.
 * @param {number} routeId
 * @returns {Promise<{route: object, stops: Array<object>} | null>}
 */
export async function getRouteWithStops(routeId) {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data: route, error: routeError } = await supabase
    .from('routes')
    .select('id, route_name, start_point, end_point')
    .eq('id', routeId)
    .maybeSingle();

  if (routeError) {
    throw new Error(routeError.message || 'Failed to fetch route');
  }

  if (!route) {
    return null;
  }

  const { data: routeStops, error: stopsError } = await supabase
    .from('route_stops')
    .select('stop_order, stops(id, stop_name, latitude, longitude)')
    .eq('route_id', routeId)
    .order('stop_order', { ascending: true });

  if (stopsError) {
    throw new Error(stopsError.message || 'Failed to fetch route stops');
  }

  const stops = (routeStops ?? [])
    .filter((entry) => entry.stops)
    .map((entry) => ({
      id: entry.stops.id,
      stop_name: entry.stops.stop_name,
      latitude: entry.stops.latitude,
      longitude: entry.stops.longitude,
      stop_order: entry.stop_order,
    }));

  return { route, stops };
}
