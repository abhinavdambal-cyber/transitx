import { getActiveAlerts } from '../services/alert.service.js';

/**
 * Handles GET /api/alerts requests.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export async function getAlerts(_req, res) {
  try {
    const alerts = await getActiveAlerts();

    return res.status(200).json({
      status: 'ok',
      count: alerts.length,
      data: alerts,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch alerts',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
