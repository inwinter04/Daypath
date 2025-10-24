// 前端认证服务：注册 / 登录 / 刷新
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export async function register(data: { email: string; password: string; displayName: string }): Promise<Tokens> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try { const body = await res.json(); throw new Error(body?.message || '注册失败'); } catch { throw new Error('注册失败'); }
  }
  return res.json();
}

export async function login(data: { email: string; password: string }): Promise<Tokens> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    try { const body = await res.json(); throw new Error(body?.message || '登录失败'); } catch { throw new Error('登录失败'); }
  }
  return res.json();
}

export async function refresh(refreshToken: string): Promise<Tokens> {
  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) {
    try { const body = await res.json(); throw new Error(body?.message || '刷新令牌失败'); } catch { throw new Error('刷新令牌失败'); }
  }
  return res.json();
}
