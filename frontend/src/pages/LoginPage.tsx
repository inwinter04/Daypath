// 登录页（独立设计、现代美观）
import React, { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { doLogin } from '../store/authSlice.js';
import { Navigate, Link } from 'react-router-dom';
import { validateEmail, validatePassword } from '../utils/toast.js';
import { LogIn, Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { accessToken, loading, error } = useAppSelector(s => (s as any).auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldError, setFieldError] = useState<string | undefined>();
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
                <LogIn size={48} strokeWidth={2.5} />
              </div>
              <h1 className="auth-logo-text">Daypath</h1>
            </div>
            <h2 className="auth-banner-title">开始您的高效之旅</h2>
            <p className="auth-banner-description">
              管理任务，培养习惯，追踪进度<br />
              让每一天都充满意义
            </p>
            <div className="auth-banner-features">
              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div className="auth-feature-text">智能任务管理</div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div className="auth-feature-text">习惯追踪</div>
              </div>
              <div className="auth-feature">
                <div className="auth-feature-icon">✓</div>
                <div className="auth-feature-text">数据统计分析</div>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧登录表单 */}
        <div className="auth-form-container">
          <div className="auth-form-wrapper">
            <div className="auth-form-header">
              <h2 className="auth-form-title">欢迎回来</h2>
              <p className="auth-form-subtitle">登录您的账号以继续使用</p>
            </div>

            <form className="auth-form" onSubmit={e => {
              e.preventDefault();
              const emailTrim = email.trim();
              
              const emailValid = validateEmail(emailTrim);
              const passwordValid = validatePassword(password);
              
              setEmailError(!emailValid);
              setPasswordError(!passwordValid);
              
              if (!emailValid || !passwordValid) return;
              
              setFieldError(undefined);
              dispatch(doLogin({ email: emailTrim, password }));
            }}>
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
                  autoFocus 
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
                  placeholder="请输入您的密码" 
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
                <span>{loading ? '登录中...' : '立即登录'}</span>
                {!loading && <ArrowRight size={20} />}
              </button>
            </form>

            <div className="auth-footer">
              <p className="auth-footer-text">
                还没有账号？
                <Link to="/register" className="auth-footer-link">立即注册</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
