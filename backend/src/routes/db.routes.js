import { Router } from 'express';
import { checkDatabase } from '../controllers/db.controller.js';

const router = Router();

router.get('/db-check', checkDatabase);

export default router;
