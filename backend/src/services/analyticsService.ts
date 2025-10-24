// 分析服务：提供更精确的统计数据（近7日趋势、习惯热力、完成率）
import { prisma } from '../lib/prisma.js';

// 工具：返回 [startUTC, endUTC) 的日期区间
function getUTCDateRange(days: number) {
  const now = new Date();
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1 - days));
  return { start, end };
}

function ymd(d: Date) {
  return d.toISOString().slice(0, 10);
}

export class AnalyticsService {
  // 近7日任务完成趋势（每天完成数）
  async taskTrend7(userId: string) {
    const { start, end } = getUTCDateRange(7);
    const rows = await prisma.task.findMany({
      where: { userId, completedAt: { gte: start, lt: end } },
      select: { completedAt: true },
      orderBy: { completedAt: 'asc' },
    });
    const buckets: Record<string, number> = {};
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getTime());
      d.setUTCDate(d.getUTCDate() + i);
      buckets[ymd(d)] = 0;
    }
    for (const r of rows) {
      const day = ymd(new Date(r.completedAt!));
      if (day in buckets) buckets[day] += 1;
    }
    return Object.entries(buckets).map(([date, count]) => ({ date, count }));
  }

  // 近7日习惯打卡热力图（行=习惯，列=日期YYYY-MM-DD，值=是否打卡）
  async habitHeatmap7(userId: string) {
    const { start, end } = getUTCDateRange(7);
    const habits = await prisma.habit.findMany({ where: { userId }, select: { id: true, name: true } });
    const comps = await prisma.habitCompletion.findMany({
      where: { userId, completedDay: { gte: start, lt: end } },
      select: { habitId: true, completedDay: true },
    });
    const days: string[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start.getTime());
      d.setUTCDate(d.getUTCDate() + i);
      days.push(ymd(d));
    }
    const set = new Set(comps.map(c => `${c.habitId}:${ymd(new Date(c.completedDay))}`));
    const matrix = habits.map(h => ({
      habitId: h.id,
      name: h.name,
      days: days.map(d => (set.has(`${h.id}:${d}`) ? 1 : 0)),
    }));
    return { days, items: matrix };
  }

  // GitHub风格热力图数据（过去N天的所有打卡记录）
  async habitGithubHeatmap(userId: string, days: number = 365) {
    const { start, end } = getUTCDateRange(days);
    
    // 获取所有打卡记录
    const completions = await prisma.habitCompletion.findMany({
      where: { userId, completedDay: { gte: start, lt: end } },
      select: { completedDay: true },
    });

    // 生成日期列表
    const dateList: string[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start.getTime());
      d.setUTCDate(d.getUTCDate() + i);
      dateList.push(ymd(d));
    }

    // 统计每天的打卡数量
    const countMap: Record<string, number> = {};
    for (const comp of completions) {
      const day = ymd(new Date(comp.completedDay));
      countMap[day] = (countMap[day] || 0) + 1;
    }

    // 返回每天的打卡数
    return dateList.map(date => ({
      date,
      count: countMap[date] || 0,
    }));
  }

  // 获取某一天的打卡详情
  async getDayCompletions(userId: string, date: string) {
    const targetDate = new Date(date + 'T00:00:00.000Z');
    const nextDate = new Date(targetDate);
    nextDate.setUTCDate(nextDate.getUTCDate() + 1);
    
    // 获取该天的所有打卡记录
    const completions = await prisma.habitCompletion.findMany({
      where: {
        userId,
        completedDay: { gte: targetDate, lt: nextDate },
      },
      include: {
        habit: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
          },
        },
      },
      orderBy: { completedAt: 'desc' },
    });
    
    return completions.map(c => ({
      id: c.id,
      habitId: c.habitId,
      habitName: c.habit.name,
      habitIcon: c.habit.icon,
      habitColor: c.habit.color,
      completedAt: c.completedAt.toISOString(),
      notes: c.notes,
    }));
  }

  // 本周任务完成率（周一到周日），分母为本周到期的任务数，分子为本周已完成的到期任务
  async weeklyCompletionRate(userId: string) {
    const now = new Date();
    const dow = now.getUTCDay(); // 0=周日
    const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - ((dow + 6) % 7)));
    const nextMonday = new Date(Date.UTC(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate() + 7));
    const tasksInWeek = await prisma.task.findMany({
      where: { userId, dueDate: { gte: monday, lt: nextMonday } },
      select: { id: true, completedAt: true },
    });
    const total = tasksInWeek.length;
    const completed = tasksInWeek.filter(t => t.completedAt && t.completedAt >= monday && t.completedAt < nextMonday).length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total, completed, rate, start: ymd(monday), end: ymd(new Date(nextMonday.getTime() - 86400000)) };
  }
}
