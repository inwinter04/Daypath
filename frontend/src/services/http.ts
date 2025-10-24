// HTTP工具：带离线队列的fetch封装（简化实现）
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';
interface Op {
  id: string;
  url: string;
  method: string;
  body?: any;
  headers?: Record<string, string>;
  createdAt: number;
}

const KEY = 'daypath_offline_ops_v1';

function loadQueue(): Op[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

function saveQueue(q: Op[]) {
  localStorage.setItem(KEY, JSON.stringify(q));
}

function getStoredTokens() {
  try {
    const raw = localStorage.getItem('daypath_auth_tokens_v1');
    if (!raw) return {} as any;
    return JSON.parse(raw);
  } catch {
    return {} as any;
  }
}

async function tryProcessQueue() {
  const q = loadQueue();
  if (q.length === 0) return;
  const remain: Op[] = [];
  for (const op of q) {
    try {
      const res = await fetch(op.url, {
        method: op.method,
        headers: { 'Content-Type': 'application/json', ...(op.headers || {}) },
        body: op.body ? JSON.stringify(op.body) : undefined,
      });
      if (!res.ok) throw new Error('retry failed');
    } catch {
      remain.push(op);
    }
  }
  saveQueue(remain);
}

window.addEventListener('online', () => {
  tryProcessQueue();
});

export async function apiFetch(url: string, init?: RequestInit & { enqueueOnFail?: boolean; simulate?: any }) {
  const tokens = getStoredTokens();
  const headers = new Headers(init?.headers as any);
  if (tokens?.accessToken) headers.set('Authorization', `Bearer ${tokens.accessToken}`);
  try {
    const res = await fetch(url, { ...init, headers });
    if (!res.ok) {
      // 若 401 且有 refreshToken，尝试刷新并重试一次
      if (res.status === 401 && tokens?.refreshToken) {
        try {
          const r = await fetch(`${API_BASE}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: tokens.refreshToken }),
          });
          if (r.ok) {
            const next = await r.json();
            const merged = { ...tokens, ...next };
            localStorage.setItem('daypath_auth_tokens_v1', JSON.stringify(merged));
            const retryHeaders = new Headers(init?.headers as any);
            retryHeaders.set('Authorization', `Bearer ${next.accessToken}`);
            const retry = await fetch(url, { ...init, headers: retryHeaders });
            if (retry.ok) return retry;
          }
        } catch {}
      }
      try {
        const data = await res.json();
        const msg = data?.message || `${res.status} ${res.statusText}`;
        throw new Error(msg);
      } catch {
        throw new Error(`${res.status} ${res.statusText}`);
      }
    }
    return res;
  } catch (e) {
    // 离线或网络错误/401时处理
    const method = (init?.method || 'GET').toUpperCase();
    const isWrite = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    if (isWrite && init?.enqueueOnFail) {
      const op: Op = {
        id: 'local-' + Math.random().toString(36).slice(2),
        url,
        method,
        body: init?.body ? JSON.parse(init.body as string) : undefined,
        headers: (init?.headers || {}) as Record<string, string>,
        createdAt: Date.now(),
      };
      const q = loadQueue();
      q.push(op);
      saveQueue(q);
      // 返回模拟响应，以便界面立即反馈（仅用于创建）
      if (init?.simulate) {
        return new Response(JSON.stringify(init.simulate), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
    }
    // 若是 401，尝试刷新一次
    if ((e as any)?.message === 'network or http error' && tokens?.refreshToken) {
      try {
        const r = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: tokens.refreshToken }),
        });
        if (r.ok) {
          const next = await r.json();
          const merged = { ...tokens, ...next };
          localStorage.setItem('daypath_auth_tokens_v1', JSON.stringify(merged));
          const retryHeaders = new Headers(init?.headers as any);
          retryHeaders.set('Authorization', `Bearer ${next.accessToken}`);
          const retry = await fetch(url, { ...init, headers: retryHeaders });
          if (retry.ok) return retry;
        }
      } catch {}
    }
    throw e;
  }
}

export async function processOfflineQueue() {
  await tryProcessQueue();
}
