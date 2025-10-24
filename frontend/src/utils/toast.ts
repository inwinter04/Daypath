// 统一的 Toast 提示工具函数
import { store } from '../store/index.js';
import { showToast } from '../store/uiSlice.js';

/**
 * Toast 提示系统 - 统一的错误和成功消息展示
 * 
 * 使用方法：
 * import { toast } from '../utils/toast.js';
 * toast.success('操作成功');
 * toast.error('操作失败');
 */
export const toast = {
  /**
   * 成功消息（绿色）
   */
  success: (message: string) => {
    store.dispatch(showToast({ type: 'success', message }));
  },
  
  /**
   * 错误消息（红色）
   */
  error: (message: string) => {
    store.dispatch(showToast({ type: 'error', message }));
  },
  
  /**
   * 警告消息（橙色）
   */
  warning: (message: string) => {
    store.dispatch(showToast({ type: 'warning', message }));
  },
  
  /**
   * 信息消息（蓝色）
   */
  info: (message: string) => {
    store.dispatch(showToast({ type: 'info', message }));
  },
};

/**
 * 表单验证辅助函数
 */

/**
 * 验证必填字段
 * @param value 字段值
 * @param fieldName 字段名称（用于错误提示）
 * @returns 验证是否通过
 */
export const validateRequired = (value: string, fieldName: string): boolean => {
  if (!value || !value.trim()) {
    toast.error(`${fieldName}不能为空`);
    return false;
  }
  return true;
};

/**
 * 验证邮箱格式
 * @param email 邮箱地址
 * @returns 验证是否通过
 */
export const validateEmail = (email: string): boolean => {
  if (!email || !email.trim()) {
    toast.error('邮箱不能为空');
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    toast.error('请输入有效的邮箱地址');
    return false;
  }
  return true;
};

/**
 * 验证密码长度
 * @param password 密码
 * @param minLength 最小长度（默认6）
 * @returns 验证是否通过
 */
export const validatePassword = (password: string, minLength: number = 6): boolean => {
  if (!password) {
    toast.error('密码不能为空');
    return false;
  }
  if (password.length < minLength) {
    toast.error(`密码长度至少为 ${minLength} 位`);
    return false;
  }
  return true;
};

/**
 * 验证字符串长度范围
 * @param value 字符串值
 * @param fieldName 字段名称
 * @param minLength 最小长度
 * @param maxLength 最大长度
 * @returns 验证是否通过
 */
export const validateLength = (
  value: string,
  fieldName: string,
  minLength: number,
  maxLength: number
): boolean => {
  const len = value.trim().length;
  if (len < minLength) {
    toast.error(`${fieldName}长度至少为 ${minLength} 个字符`);
    return false;
  }
  if (len > maxLength) {
    toast.error(`${fieldName}长度不能超过 ${maxLength} 个字符`);
    return false;
  }
  return true;
};
