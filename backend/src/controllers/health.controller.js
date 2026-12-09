/**
 * Handles health check requests to verify the API server is running.
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 */
export function getHealth(_req, res) {
  res.status(200).json({
    status: 'ok',
    service: 'TransitX Backend',
    timestamp: new Date().toISOString(),
  });
}
