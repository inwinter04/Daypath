// 路由：/dashboard
import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { auth } from '../middleware/auth.js';

export const router = Router();

// 今日仪表盘
router.get('/today', auth, dashboardController.getToday);
