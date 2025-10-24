// 基础错误类型与辅助方法（统一错误码、状态与详细信息）
export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, message: string, code = 'error', details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// 常用错误构造器（语义化）
export const badRequest = (message = '请求参数不合法', details?: unknown) =>
  new ApiError(400, message, 'bad_request', details);
export const unauthorized = (message = '未授权') =>
  new ApiError(401, message, 'unauthorized');
export const forbidden = (message = '无权限执行此操作') =>
  new ApiError(403, message, 'forbidden');
export const notFound = (message = '资源不存在') =>
  new ApiError(404, message, 'not_found');
export const conflict = (message = '资源冲突', details?: unknown) =>
  new ApiError(409, message, 'conflict', details);
export const internal = (message = '服务器内部错误', details?: unknown) =>
  new ApiError(500, message, 'internal_error', details);
