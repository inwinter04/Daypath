// 用户服务：查询、资料更新、密码修改等
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { logger } from '../lib/logger.js';
import { ApiError, notFound, conflict, badRequest } from '../lib/errors.js';
import { UpdateUserProfileInput, UserDTO, toUserDTO } from '../models/User.js';

export class UserService {
  // 根据 ID 查询用户
  async getById(id: string): Promise<UserDTO | null> {
    const u = await prisma.user.findUnique({ where: { id } });
    return u ? toUserDTO(u) : null;
  }

  // 根据邮箱查询用户（常用于校验）
  async getByEmail(email: string): Promise<UserDTO | null> {
    const u = await prisma.user.findUnique({ where: { email } });
    return u ? toUserDTO(u) : null;
  }

  // 更新资料（昵称/时区/偏好）
  async updateProfile(userId: string, patch: UpdateUserProfileInput): Promise<UserDTO> {
    if (!patch || Object.keys(patch).length === 0) throw badRequest('更新内容不能为空');
    const existed = await prisma.user.findUnique({ where: { id: userId } });
    if (!existed) throw notFound('用户不存在');

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        displayName: patch.displayName ?? existed.displayName,
        timezone: patch.timezone ?? existed.timezone,
        preferences: patch.preferences ?? existed.preferences,
      },
    });
    logger.info('user.update_profile.success', { userId });
    return toUserDTO(updated);
  }

  // 修改密码（要求提供旧密码）
  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const u = await prisma.user.findUnique({ where: { id: userId } });
    if (!u) throw notFound('用户不存在');
    const ok = await bcrypt.compare(oldPassword, u.passwordHash);
    if (!ok) throw badRequest('旧密码不正确');
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
    logger.info('user.change_password.success', { userId });
  }

  // 修改邮箱（需保证唯一）
  async changeEmail(userId: string, newEmail: string): Promise<UserDTO> {
    const existed = await prisma.user.findUnique({ where: { email: newEmail } });
    if (existed && existed.id !== userId) throw conflict('邮箱已被占用');
    const updated = await prisma.user.update({ where: { id: userId }, data: { email: newEmail } });
    logger.info('user.change_email.success', { userId });
    return toUserDTO(updated);
  }

  // 删除账号（软/硬删除：此处为硬删除，谨慎使用）
  async delete(userId: string): Promise<void> {
    await prisma.user.delete({ where: { id: userId } });
    logger.warn('user.delete.success', { userId });
  }
}
