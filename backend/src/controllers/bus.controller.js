import { getAllBuses, getBusLatestPosition, getBusEta } from '../services/bus.service.js';

/**
 * Handles GET /api/buses requests.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export async function getBuses(_req, res) {
  try {
    const buses = await getAllBuses();

    return res.status(200).json({
      status: 'ok',
      count: buses.length,
      data: buses,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch buses',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}

/**
 * Handles GET /api/buses/:id/position requests.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export async function getBusPosition(req, res) {
  const busId = Number(req.params.id);

  if (!Number.isInteger(busId) || busId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid bus ID. Bus ID must be a positive integer.',
    });
  }

  try {
    const position = await getBusLatestPosition(busId);

    if (!position) {
      return res.status(404).json({
        status: 'error',
        message: `Bus with ID ${busId} not found or has no recorded position`,
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: position,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to fetch bus position',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}

/**
 * Handles GET /api/buses/:id/eta requests.
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 */
export async function getBusEtaController(req, res) {
  const busId = Number(req.params.id);

  if (!Number.isInteger(busId) || busId <= 0) {
    return res.status(400).json({
      status: 'error',
      message: 'Invalid bus ID. Bus ID must be a positive integer.',
    });
  }

  try {
    const eta = await getBusEta(busId);

    if (!eta) {
      return res.status(404).json({
        status: 'error',
        message: `Bus with ID ${busId}, its route, position, or stops could not be found`,
      });
    }

    return res.status(200).json({
      status: 'ok',
      data: eta,
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      message: 'Failed to calculate bus ETA',
      error: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
