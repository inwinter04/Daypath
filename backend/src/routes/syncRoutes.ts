// 路由：/sync/operations
import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { listOperations, submitOperations } from '../controllers/syncController.js';

export const router = Router();

router.get('/operations', auth, listOperations);
router.post('/operations', auth, submitOperations);
