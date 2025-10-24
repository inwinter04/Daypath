// 离线存储：简单 localStorage 封装（Node 环境回退内存）
const isBrowser = typeof window !== 'undefined' && !!window.localStorage;

const mem = new Map<string, string>();

export const offlineStorage = {
  getItem(key: string): string | null {
    if (isBrowser) return window.localStorage.getItem(key);
    return mem.get(key) ?? null;
  },
  setItem(key: string, val: string) {
    if (isBrowser) window.localStorage.setItem(key, val);
    else mem.set(key, val);
  },
  removeItem(key: string) {
    if (isBrowser) window.localStorage.removeItem(key);
    else mem.delete(key);
  }
};
