// 前端服务：仪表盘精确统计数据
import { apiFetch } from './http.js';
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';

export interface TrendPoint { date: string; count: number }
export interface HeatmapItem { habitId: string; name: string; days: number[] }

export async function getTaskTrend7(): Promise<TrendPoint[]> {
  const res = await apiFetch(`${API_BASE}/analytics/tasks/trend7`);
  return res.json();
}

export async function getHabitHeatmap7(): Promise<{ days: string[]; items: HeatmapItem[] }> {
  const res = await apiFetch(`${API_BASE}/analytics/habits/heatmap7`);
  return res.json();
}

export async function getWeeklyCompletionRate(): Promise<{ total: number; completed: number; rate: number; start: string; end: string }>{
  const res = await apiFetch(`${API_BASE}/analytics/tasks/weekly-rate`);
  return res.json();
}

export async function getGitHubHeatmap(days: number = 365): Promise<Array<{ date: string; count: number }>> {
  const res = await apiFetch(`${API_BASE}/analytics/habits/github-heatmap?days=${days}`);
  return res.json();
}

export interface DayCompletion {
  id: string;
  habitId: string;
  habitName: string;
  habitIcon: string | null;
  habitColor: string | null;
  completedAt: string;
  notes: string | null;
}

export async function getDayCompletions(date: string): Promise<DayCompletion[]> {
  const res = await apiFetch(`${API_BASE}/analytics/habits/day-completions?date=${date}`);
  return res.json();
}