import { getAllStops } from '../services/stop.service.js';

/**
 * Handles GET /api/stops requests.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export async function getStops(_req, res) {
  try {
    const stops = await getAllStops();

    return res.status(200).json({
      status: 'ok',
      count: stops.length,
      data: stops,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch stops',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
