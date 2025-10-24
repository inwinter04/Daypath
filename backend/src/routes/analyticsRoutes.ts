// 路由：/analytics
import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getTaskTrend7, getHabitHeatmap7, getHabitGithubHeatmap, getDayCompletions, getWeeklyCompletionRate } from '../controllers/analyticsController.js';

export const router = Router();

// 近7日任务完成趋势
router.get('/tasks/trend7', auth, getTaskTrend7);
// 近7日习惯打卡热力图
router.get('/habits/heatmap7', auth, getHabitHeatmap7);
// GitHub风格习惯打卡热力图
router.get('/habits/github-heatmap', auth, getHabitGithubHeatmap);
// 获取某一天的打卡详情
router.get('/habits/day-completions', auth, getDayCompletions);
// 本周任务完成率
router.get('/tasks/weekly-rate', auth, getWeeklyCompletionRate);
