// 同步管理器：维护离线队列与定时/手动刷新
import { ApiClient } from './apiClient.js';
import { offlineStorage } from './offlineStorage.js';
import { validateSyncOp } from './validation.js';
import type { SyncOperationDTO, SubmitResultDTO } from './types.js';

const KEY = 'daypath_sync_queue';

export class SyncManager {
  constructor(private api: ApiClient) {}

  enqueue(op: SyncOperationDTO) {
    validateSyncOp(op);
    const list = this._load();
    list.push(op);
    offlineStorage.setItem(KEY, JSON.stringify(list));
  }

  async flush(): Promise<SubmitResultDTO> {
    const list = this._load();
    if (list.length === 0) return { accepted: [], rejected: [] };
    const result = await this.api.request<SubmitResultDTO>('/sync/operations', {
      method: 'POST',
      body: JSON.stringify(list)
    });
    // 移除已接受的项
    const rest = list.filter(op => !result.accepted.includes(op.id));
    offlineStorage.setItem(KEY, JSON.stringify(rest));
    return result;
  }

  private _load(): SyncOperationDTO[] {
    const raw = offlineStorage.getItem(KEY);
    try { return raw ? JSON.parse(raw) : []; } catch { return []; }
  }
}
