// 组件：仪表盘（从 Redux 读取 today 概览）
import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { fetchToday } from '../store/dashboardSlice.js';

export default function Dashboard() {
  const dispatch = useAppDispatch();
  const { tasks, habits, completionRate, loading } = useAppSelector(s => (s as any).dashboard || {});

  useEffect(() => { dispatch(fetchToday()); }, [dispatch]);

  if (loading) return <div className="card" style={{ width: '100%', minWidth: '100%' }}><div className="card-body">仪表盘加载中...</div></div>;

  return (
    <div className="card" style={{ width: '100%', minWidth: '100%' }}>
      <div className="card-body">
        <h2 className="section-title">今日概览</h2>
        <div style={{ display: 'flex', gap: 16 }}>
          <div className="stat-card"><div className="stat-title">任务</div><div className="stat-value">{tasks?.length || 0}</div></div>
          <div className="stat-card"><div className="stat-title">习惯</div><div className="stat-value">{habits?.length || 0}</div></div>
          <div className="stat-card"><div className="stat-title">完成率</div><div className="stat-value">{Math.round((completionRate || 0) * 100)}%</div></div>
        </div>
      </div>
    </div>
  );
}
