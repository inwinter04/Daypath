// 认证服务：注册 / 登录 / 刷新令牌
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma.js';
import { config } from '../config/index.js';

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

function signAccessToken(userId: string): string {
  return jwt.sign({ sub: userId, type: 'access' }, config.jwtSecret, { expiresIn: '30m' });
}

function signRefreshToken(userId: string): string {
  const secret = process.env.REFRESH_TOKEN_SECRET || config.jwtSecret;
  return jwt.sign({ sub: userId, type: 'refresh' }, secret, { expiresIn: '7d' });
}

export class AuthService {
  async register(email: string, password: string, displayName: string): Promise<Tokens> {
    const existed = await prisma.user.findUnique({ where: { email } });
    if (existed) throw new Error('邮箱已被注册');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash, displayName, timezone: 'Asia/Shanghai', preferences: {} },
    });
    return { accessToken: signAccessToken(user.id), refreshToken: signRefreshToken(user.id) };
  }

  async login(email: string, password: string): Promise<Tokens> {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new Error('邮箱或密码错误');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new Error('邮箱或密码错误');
    await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return { accessToken: signAccessToken(user.id), refreshToken: signRefreshToken(user.id) };
  }

  async refresh(refreshToken: string): Promise<Tokens> {
    try {
      const secret = process.env.REFRESH_TOKEN_SECRET || config.jwtSecret;
      const payload = jwt.verify(refreshToken, secret) as any;
      const userId = payload.sub as string;
      // 可在此加入黑名单/版本号校验
      return { accessToken: signAccessToken(userId), refreshToken: signRefreshToken(userId) };
    } catch {
      throw new Error('刷新令牌无效');
    }
  }
}
