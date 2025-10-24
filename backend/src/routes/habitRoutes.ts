// 路由：/habits - 完整功能版本
import { Router } from 'express';
import * as habitController from '../controllers/habitController.js';
import { auth } from '../middleware/auth.js';

export const router = Router();

// 创建习惯
router.post('/', auth, habitController.createHabit);
// 查询习惯列表
router.get('/', auth, habitController.listHabits);
// 更新习惯
router.put('/:id', auth, habitController.updateHabit);
// 删除习惯
router.delete('/:id', auth, habitController.deleteHabit);
// 打卡完成
router.post('/:id/complete', auth, habitController.completeHabit);
// 撤销打卡
router.post('/:id/uncomplete', auth, habitController.uncompleteHabit);
// 获取打卡历史
router.get('/:id/completions', auth, habitController.getCompletions);
// 检查今天是否已打卡
router.get('/:id/check-today', auth, habitController.checkTodayCompletion);
