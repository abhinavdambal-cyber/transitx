import { getAllRoutes, getRouteWithStops } from '../services/route.service.js';

/**
 * Handles GET /api/routes requests.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export async function getRoutes(_req, res) {
  try {
    const routes = await getAllRoutes();

    return res.status(200).json({
      status: 'ok',
      count: routes.length,
      data: routes,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch routes',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}

/**
 * Handles GET /api/routes/:id/stops requests.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export async function getRouteStops(req, res) {
  const routeId = Number(req.params.id);

  if (!Number.isInteger(routeId) || routeId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid route ID. Route ID must be a positive integer.',
    });
  }

  try {
    const result = await getRouteWithStops(routeId);

    if (!result) {
      return res.status(404).json({
        status: 'error',
        message: `Route with ID ${routeId} not found`,
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: result,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch route stops',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
