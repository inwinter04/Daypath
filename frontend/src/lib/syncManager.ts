// 前端同步：封装 shared SyncManager 的使用
import { ApiClient } from '../../../shared/lib/apiClient.js';
import { SyncManager } from '../../../shared/lib/syncManager.js';
import type { SyncOperationDTO } from '../../../shared/lib/types.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/v1';
const api = new ApiClient({
  baseUrl: API_BASE,
  getToken: () => {
    try {
      const raw = localStorage.getItem('daypath_auth_tokens_v1');
      if (!raw) return null;
      const { accessToken } = JSON.parse(raw);
      return accessToken || null;
    } catch { return null; }
  }
});

export const syncManager = new SyncManager(api);

// 示例：供组件调用
export function enqueueOp(op: SyncOperationDTO) {
  syncManager.enqueue(op);
}

export async function flushOps() {
  return syncManager.flush();
}
