import { supabase } from '../config/supabase.js';

/**
 * Fetches all buses along with their related route and latest GPS position record.
 * @returns {Promise<Array<object>>}
 */
export async function getAllBuses() {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data, error } = await supabase
    .from('buses')
    .select('*, routes(*), bus_positions(*)')
    .order('id', { ascending: true })
    .order('recorded_at', { referencedTable: 'bus_positions', ascending: false })
    .limit(1, { referencedTable: 'bus_positions' });

  if (error) {
    throw new Error(error.message || 'Database query failed');
  }

  return data ?? [];
}

/**
 * Fetches a bus and its latest recorded GPS position.
 * @param {number} busId
 * @returns {Promise<{bus_id: number, bus_number: string, latitude: number, longitude: number, speed: number, recorded_at: string} | null>}
 */
export async function getBusLatestPosition(busId) {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data: bus, error: busError } = await supabase
    .from('buses')
    .select('id, bus_number')
    .eq('id', busId)
    .maybeSingle();

  if (busError) {
    throw new Error(busError.message || 'Failed to fetch bus');
  }

  if (!bus) {
    return null;
  }

  const { data: position, error: posError } = await supabase
    .from('bus_positions')
    .select('latitude, longitude, speed, recorded_at')
    .eq('bus_id', busId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (posError) {
    throw new Error(posError.message || 'Failed to fetch bus position');
  }

  if (!position) {
    return null;
  }

  return {
    bus_id: bus.id,
    bus_number: bus.bus_number,
    latitude: position.latitude,
    longitude: position.longitude,
    speed: position.speed,
    recorded_at: position.recorded_at,
  };
}

const EARTH_RADIUS_KM = 6371;
const FALLBACK_SPEED_KMH = 25;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates great-circle distance in kilometers using the Haversine formula.
 */
function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Calculates demo ETA for a bus to reach its next stop.
 * Demo rule: selects the second stop (stop_order 2) on the route if available,
 * otherwise falls back to the first stop.
 * @param {number} busId
 * @returns {Promise<{bus_id: number, bus_number: string, next_stop_id: number, next_stop_name: string, distance_km: number, speed_kmh: number, eta_minutes: number} | null>}
 */
export async function getBusEta(busId) {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const { data: bus, error: busError } = await supabase
    .from('buses')
    .select('id, bus_number, route_id')
    .eq('id', busId)
    .maybeSingle();

  if (busError) {
    throw new Error(busError.message || 'Failed to fetch bus');
  }

  if (!bus || !bus.route_id) {
    return null;
  }

  const { data: position, error: posError } = await supabase
    .from('bus_positions')
    .select('latitude, longitude, speed')
    .eq('bus_id', busId)
    .order('recorded_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (posError) {
    throw new Error(posError.message || 'Failed to fetch bus position');
  }

  if (!position) {
    return null;
  }

  const { data: routeStops, error: stopsError } = await supabase
    .from('route_stops')
    .select('stop_order, stops(id, stop_name, latitude, longitude)')
    .eq('route_id', bus.route_id)
    .order('stop_order', { ascending: true });

  if (stopsError) {
    throw new Error(stopsError.message || 'Failed to fetch route stops');
  }

  const orderedStops = (routeStops ?? []).filter((entry) => entry.stops);
  if (orderedStops.length === 0) {
    return null;
  }

  // Demo next-stop rule: pick the second stop on the route when available, else the first stop.
  const selectedEntry = orderedStops.length > 1 ? orderedStops[1] : orderedStops[0];
  const nextStop = selectedEntry.stops;

  const rawDistanceKm = haversineDistanceKm(
    position.latitude,
    position.longitude,
    nextStop.latitude,
    nextStop.longitude
  );
  const distance_km = Number(rawDistanceKm.toFixed(2));

  const parsedSpeed = Number(position.speed);
  const speed_kmh =
    Number.isFinite(parsedSpeed) && parsedSpeed > 0 ? parsedSpeed : FALLBACK_SPEED_KMH;

  const eta_minutes = Number(((rawDistanceKm / speed_kmh) * 60).toFixed(1));

  return {
    bus_id: bus.id,
    bus_number: bus.bus_number,
    next_stop_id: nextStop.id,
    next_stop_name: nextStop.stop_name,
    distance_km,
    speed_kmh,
    eta_minutes,
  };
}
