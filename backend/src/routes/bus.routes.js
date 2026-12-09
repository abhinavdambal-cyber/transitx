import { Router } from 'express';
import { getBuses, getBusPosition, getBusEtaController } from '../controllers/bus.controller.js';

const router = Router();

router.get('/buses', getBuses);
router.get('/buses/:id/position', getBusPosition);
router.get('/buses/:id/eta', getBusEtaController);

export default router;
