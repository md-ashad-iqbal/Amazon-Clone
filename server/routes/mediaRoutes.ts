import { Router } from 'express';
import { serveMedia } from '../controllers/adminController.js';

const router = Router();
router.get('/:id', serveMedia);

export default router;
