// 仪表盘服务：汇总当天任务与习惯
import { Task } from '../models/Task.js';
import { Habit } from '../models/Habit.js';
import { TaskService } from './taskService.js';
import { HabitService } from './habitService.js';

export class DashboardService {
  constructor(private taskSvc = new TaskService(), private habitSvc = new HabitService()) {}

  // 简化：按服务器日期的 YYYY-MM-DD 作为“今天”
  async today(userId: string): Promise<{ date: string; tasks: Task[]; habits: Habit[] }> {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const tasks = (await this.taskSvc.listByUser(userId)).filter(t => t.dueDate <= today);
    const habits = await this.habitSvc.listByUser(userId);
    return { date: today, tasks, habits };
  }
}
