import { Router } from 'express';
import { getRoutes, getRouteStops } from '../controllers/route.controller.js';

const router = Router();

router.get('/routes', getRoutes);
router.get('/routes/:id/stops', getRouteStops);

export default router;
