// 注册页（独立设计、现代美观）
import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { doRegister } from '../store/authSlice.js';
import { Navigate, Link } from 'react-router-dom';
import { validateEmail, validatePassword, validateRequired } from '../utils/toast.js';
import { UserPlus, Mail, Lock, User, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const dispatch = useAppDispatch();
  const { accessToken, loading, error } = useAppSelector(s => (s as any).auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [passwordError, setPasswordError] = useState(false);

  if (accessToken) return <Navigate to="/dashboard" replace />;

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* 左侧装饰区域 */}
        <div className="auth-banner">
          <div className="auth-banner-content">
            <div className="auth-logo">
              <div className="auth-logo-icon">
                <UserPlus size={48} strokeWidth={2.5} />
              </div>
              <h1 className="auth-logo-text">Daypath</h1>
            </div>
            <h2 className="auth-banner-title">开启高效生活</h2>
            <p className="auth-banner-description">
              注册账号，解锁全部功能<br />
              让每一天都充满成就感
            </p>
            <div className="auth-banner-features">
              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div className="auth-feature-text">免费使用</div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div className="auth-feature-text">数据安全</div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div className="auth-feature-text">多端同步</div>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧注册表单 */}
        <div className="auth-form-container">
          <div className="auth-form-wrapper">
            <div className="auth-form-header">
              <h2 className="auth-form-title">创建新账号</h2>
              <p className="auth-form-subtitle">填写信息，开始您的高效之旅</p>
            </div>

            <form className="auth-form" onSubmit={e => {
              e.preventDefault();
              const emailTrim = email.trim();
              const nameTrim = displayName.trim();
              
              const nameValid = validateRequired(nameTrim, '显示名称');
              const emailValid = validateEmail(emailTrim);
              const passwordValid = validatePassword(password);
              
              setNameError(!nameValid);
              setEmailError(!emailValid);
              setPasswordError(!passwordValid);
              
              if (!nameValid || !emailValid || !passwordValid) return;
              
              setFieldError(undefined);
              dispatch(doRegister({ email: emailTrim, password, displayName: nameTrim }));
            }}>
              <div className="form-group">
                <label className="form-label" htmlFor="displayName">
                  <User size={16} />
                  <span>您的名字</span>
                </label>
                <input 
                  id="displayName"
                  className={`input input-lg ${nameError ? 'error' : ''}`}
                  type="text" 
                  placeholder="请输入您的名字" 
                  value={displayName} 
                  onChange={e => {
                    setDisplayName(e.target.value);
                    if (nameError) setNameError(false);
                  }} 
                  required 
                  autoFocus 
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="email">
                  <Mail size={16} />
                  <span>邮箱地址</span>
                </label>
                <input 
                  id="email"
                  className={`input input-lg ${emailError ? 'error' : ''}`}
                  type="email" 
                  placeholder="请输入您的邮箱" 
                  value={email} 
                  onChange={e => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(false);
                  }} 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="password">
                  <Lock size={16} />
                  <span>密码</span>
                </label>
                <input 
                  id="password"
                  className={`input input-lg ${passwordError ? 'error' : ''}`}
                  type="password" 
                  placeholder="请设置密码（至少6位）" 
                  value={password} 
                  onChange={e => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(false);
                  }} 
                  required 
                />
              </div>

              {(fieldError || error) && (
                <div className="alert alert-error" role="alert">
                  {fieldError || error}
                </div>
              )}

              <button className="btn btn-lg auth-submit-btn" type="submit" disabled={loading}>
                <span>{loading ? '注册中...' : '立即注册'}</span>
                {!loading && <ArrowRight size={20} />}
              </button>
            </form>

            <div className="auth-footer">
              <p className="auth-footer-text">
                已经有账号？
                <Link to="/login" className="auth-footer-link">立即登录</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
