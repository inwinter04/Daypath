// 模型：用户（与 Prisma User 映射的领域模型与DTO）
export interface UserDTO {
  id: string;
  email: string;
  displayName: string;
  timezone: string;
  createdAt: string;
  lastLoginAt?: string | null;
  preferences?: unknown;
}

// 资料更新请求体
export interface UpdateUserProfileInput {
  displayName?: string;
  timezone?: string;
  preferences?: unknown;
}

// 从 Prisma 用户实体转换为 DTO（统一时间为 ISO 字符串）
export function toUserDTO(u: any): UserDTO {
  return {
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    timezone: u.timezone,
    createdAt: new Date(u.createdAt).toISOString(),
    lastLoginAt: u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : null,
    preferences: u.preferences ?? undefined,
  };
}
