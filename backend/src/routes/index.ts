// API v1 根路由
import { Router } from 'express';
import { router as taskRoutes } from './taskRoutes.js';
import { router as habitRoutes } from './habitRoutes.js';
import { router as dashboardRoutes } from './dashboardRoutes.js';
import { router as syncRoutes } from './syncRoutes.js';
import { router as analyticsRoutes } from './analyticsRoutes.js';
import { router as authRoutes } from './authRoutes.js';

export const router = Router();

router.use('/auth', authRoutes);
// 任务相关（需鉴权）
router.use('/tasks', taskRoutes);
// 习惯相关（需鉴权）
router.use('/habits', habitRoutes);
// 仪表盘（需鉴权）
router.use('/dashboard', dashboardRoutes);
// 同步（需鉴权）
router.use('/sync', syncRoutes);
// 分析统计（需鉴权）
router.use('/analytics', analyticsRoutes);
