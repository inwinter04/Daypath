// 统一请求封装（浏览器与Node均可用）
export interface ApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null;
}

export class ApiClient {
  constructor(private opts: ApiClientOptions) {}

  // 简易请求
  async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> || {}),
    };
    const token = this.opts.getToken?.();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${this.opts.baseUrl}${path}`, { ...init, headers });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}: ${text}`);
    }
    return res.json() as Promise<T>;
  }
}
