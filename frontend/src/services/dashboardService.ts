// 前端服务：仪表盘API调用（对接 /dashboard/today）
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';

export async function getToday() {
  const res = await fetch(`${API_BASE}/dashboard/today`, {
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return res.json();
}
