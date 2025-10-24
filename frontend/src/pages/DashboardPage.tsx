// 页面：仪表盘（展示专用，不承载创建动作）—— 接入精准统计与专业图表库
import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { fetchTasks } from '../store/taskSlice.js';
import { fetchHabits, doCompleteHabit } from '../store/habitSlice.js';
import TrendEChart from '../components/TrendEChart.js';
import GitHubHeatmap from '../components/GitHubHeatmap.js';
import DayDetailModal from '../components/DayDetailModal.js';
import DonutEChart from '../components/DonutEChart.js';
import { getTaskTrend7, getGitHubHeatmap, getWeeklyCompletionRate } from '../services/statsService.js';
import { toast } from '../utils/toast.js';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector(s => s.tasks.items);
  const habits = useAppSelector(s => (s as any).habits.items);

  // 精确统计数据状态
  const [trend7, setTrend7] = useState<{ date: string; count: number }[]>([]);
  const [githubHeatmap, setGithubHeatmap] = useState<Array<{ date: string; count: number }>>([]);
  const [weeklyRate, setWeeklyRate] = useState<{ total: number; completed: number; rate: number; start: string; end: string } | null>(null);
  
  // 记录今天已打卡的习惯
  const [completedToday, setCompletedToday] = useState<Set<string>>(new Set());
  
  // 选中的日期详情
  const [selectedDay, setSelectedDay] = useState<{ date: string; count: number } | null>(null);

  useEffect(() => {
    // 拉取基础列表数据（仅展示）
    dispatch(fetchTasks());
    dispatch(fetchHabits());
    // 拉取仪表盘统计数据
    (async () => {
      try {
        const [t, h, r] = await Promise.all([
          getTaskTrend7(),
          getGitHubHeatmap(365),
          getWeeklyCompletionRate(),
        ]);
        setTrend7(t);
        setGithubHeatmap(h);
        setWeeklyRate(r);
      } catch (e) {
        // 静默失败，界面维持基础展示
        console.warn('统计数据加载失败', e);
      }
    })();
  }, [dispatch]);

  // 检查今天已打卡的习惯
  useEffect(() => {
    const checkCompletions = async () => {
      const completed = new Set<string>();
      const today = new Date().toISOString().slice(0, 10);
      
      for (const habit of habits) {
        // 检查 lastCompletedAt 是否是今天
        if (habit.lastCompletedAt) {
          const lastDate = new Date(habit.lastCompletedAt).toISOString().slice(0, 10);
          if (lastDate === today) {
            completed.add(habit.id);
          }
        }
      }
      setCompletedToday(completed);
    };
    
    if (habits.length > 0) {
      checkCompletions();
    }
  }, [habits]);

  const activeTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const topHabits = [...habits].sort((a, b) => (b.currentStreak || 0) - (a.currentStreak || 0)).slice(0, 5);

  // 处理打卡操作
  const handleCompleteHabit = async (habitId: string, habitName: string) => {
    // 检查今天是否已打卡
    if (completedToday.has(habitId)) {
      toast.warning(`${habitName} 今天已经打过卡了 ✓`);
      return;
    }

    try {
      console.log('开始打卡', { habitId, habitName });
      const result = await dispatch(doCompleteHabit({ id: habitId })).unwrap();
      console.log('打卡成功，返回数据：', result);
      
      // 标记为今天已打卡
      setCompletedToday(prev => new Set(prev).add(habitId));
      
      toast.success(`打卡成功：${habitName} ✓ (连续 ${result.currentStreak} 天)`);
      // 刷新习惯列表和统计数据
      await dispatch(fetchHabits());
      const [t, h, r] = await Promise.all([
        getTaskTrend7(),
        getGitHubHeatmap(365),
        getWeeklyCompletionRate(),
      ]);
      setTrend7(t);
      setGithubHeatmap(h);
      setWeeklyRate(r);
    } catch (error: any) {
      console.error('打卡失败：', error);
      toast.error(`打卡失败：${error.message || '未知错误'}`);
    }
  };

  return (
    <div>
      {/* 欢迎标题 */}
      <div style={{ marginBottom: 32 }}>
        <h1 className="page-title" style={{ marginBottom: 8 }}>仪表盘</h1>
        <p className="helper">您的日常概览和统计数据</p>
      </div>

      <div className="grid">
        {/* 总览卡片 */}
        <section className="col-12" style={{ marginBottom: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
            <div className="stat-card">
              <div className="stat-title">📋 未完成任务</div>
              <div className="stat-value">{activeTasks.length}</div>
              <div className="stat-sub">前往"任务"页继续处理</div>
            </div>
            <div className="stat-card">
              <div className="stat-title">✅ 已完成任务</div>
              <div className="stat-value">{completedTasks.length}</div>
              <div className="stat-sub">今日进度一目了然</div>
            </div>
            <div className="stat-card">
              <div className="stat-title">🔄 活跃习惯</div>
              <div className="stat-value">{habits.length}</div>
              <div className="stat-sub">前往"习惯"页继续打卡</div>
            </div>
          </div>
        </section>

        {/* 本周趋势 + 完成率环形图（专业图表） */}
        <section className="col-8">
          <div className="card">
            <div className="card-body">
              <h2 className="section-title">📈 本周趋势</h2>
              <TrendEChart points={trend7} />
            </div>
          </div>
        </section>
        <section className="col-4">
          <div className="card">
            <div className="card-body">
              <h3 className="section-title">🎯 完成率</h3>
              <DonutEChart completed={weeklyRate?.completed || 0} total={weeklyRate?.total || 0} />
            </div>
          </div>
        </section>

        {/* GitHub风格打卡热力图 */}
        <section className="col-12">
          <div className="card">
            <div className="card-body">
              <h3 className="section-title">🔥 习惯打卡热力图（近一年）</h3>
              <p className="helper" style={{ marginBottom: 12 }}>
                每个格子代表一天，颜色越深表示打卡次数越多。点击有颜色的格子查看详情
              </p>
              <GitHubHeatmap 
                data={githubHeatmap} 
                days={365}
                onDayClick={(date, count) => setSelectedDay({ date, count })}
              />
            </div>
          </div>
        </section>

        {/* 任务预览（只读） */}
        <section className="col-8">
          <div className="card">
            <div className="card-body">
              <h2 className="section-title">📝 任务预览</h2>
              <ul className="list" style={{ marginTop: 12 }}>
                {activeTasks.length === 0 ? (
                  <li className="empty-state">
                    <div className="empty-state-icon">✨</div>
                    <div className="empty-state-title">暂无待办任务</div>
                    <div className="empty-state-description">前往"任务"页创建与管理您的任务</div>
                  </li>
                ) : (
                  activeTasks.slice(0, 6).map(t => (
                    <li className="item" key={t.id}>
                      <div className="item-title" style={{ fontSize: 15, fontWeight: 600 }}>{t.title}</div>
                      <div className="item-meta">📅 {t.dueDate || '无截止日期'}</div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </section>

        {/* 习惯排行（只读，允许快捷打卡按钮可选） */}
        <section className="col-4">
          <div className="card">
            <div className="card-body">
              <h3 className="section-title">🏆 习惯连续天数排行</h3>
              <ul className="list" style={{ marginTop: 12 }}>
                {topHabits.length === 0 ? (
                  <li className="empty-state">
                    <div className="empty-state-icon">🌱</div>
                    <div className="empty-state-title">暂无习惯</div>
                    <div className="empty-state-description">前往"习惯"页创建您的第一个习惯</div>
                  </li>
                ) : (
                  topHabits.map(h => {
                    const isCompletedToday = completedToday.has(h.id);
                    return (
                      <li className="item" key={h.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 10 }}>
                        <div className="item-title">
                          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                            {h.name}
                            {isCompletedToday && <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>✓ 已打卡</span>}
                          </div>
                          <div className="item-meta" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            <span>🔥 连续 {h.currentStreak} 天</span>
                            <span>📊 总计 {h.totalCompletions} 次</span>
                          </div>
                        </div>
                        <button 
                          className="btn btn-ghost btn-sm" 
                          onClick={() => handleCompleteHabit(h.id, h.name)}
                          disabled={isCompletedToday}
                          style={{ opacity: isCompletedToday ? 0.5 : 1 }}
                        >
                          {isCompletedToday ? '✓ 已打卡' : '✓ 今日打卡'}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* 日期详情弹窗 */}
      {selectedDay && (
        <DayDetailModal
          date={selectedDay.date}
          count={selectedDay.count}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  );
}
