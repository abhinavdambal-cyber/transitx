import express from 'express';
import healthRoutes from './routes/health.routes.js';
import dbRoutes from './routes/db.routes.js';
import busRoutes from './routes/bus.routes.js';
import routeRoutes from './routes/route.routes.js';
import stopRoutes from './routes/stop.routes.js';
import alertRoutes from './routes/alert.routes.js';
import { startSimulation, stopSimulation } from './services/simulationService.js';

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins =
  configuredOrigins.length > 0
    ? configuredOrigins
    : isProduction
      ? []
      : ['http://localhost:3000', 'http://localhost:5173'];

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  }

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  return next();
});

app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api', dbRoutes);
app.use('/api', busRoutes);
app.use('/api', routeRoutes);
app.use('/api', stopRoutes);
app.use('/api', alertRoutes);

const server = app.listen(PORT, () => {
  console.log(`TransitX backend server running on http://localhost:${PORT}`);
  startSimulation();
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    stopSimulation();
    server.close(() => process.exit(0));
  });
}
