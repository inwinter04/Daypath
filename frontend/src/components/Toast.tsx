// 全局 Toast 容器（悬停暂停 + 手动关闭）
import React, { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks.js';
import { hideToast } from '../store/uiSlice.js';

export default function ToastContainer() {
  const { toasts } = useAppSelector(s => (s as any).ui);
  const dispatch = useAppDispatch();
  // 计时器引用：按 id 存储，支持悬停清除与移出重启
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    // 为新 toast 启动计时器，已存在的不重复设置
    toasts.forEach(t => {
      if (!timersRef.current[t.id]) {
        timersRef.current[t.id] = window.setTimeout(() => {
          dispatch(hideToast(t.id));
          delete timersRef.current[t.id];
        }, 3000);
      }
    });
    // 清理已被移除的 toast 的定时器
    Object.keys(timersRef.current).forEach(id => {
      if (!toasts.find(t => t.id === id)) {
        clearTimeout(timersRef.current[id]);
        delete timersRef.current[id];
      }
    });
  }, [toasts, dispatch]);

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.slice(-5).map(t => (
        <div
          key={t.id}
          className={`toast toast-${t.type}`}
          onMouseEnter={() => { if (timersRef.current[t.id]) { clearTimeout(timersRef.current[t.id]); delete timersRef.current[t.id]; } }}
          onMouseLeave={() => { if (!timersRef.current[t.id]) { timersRef.current[t.id] = window.setTimeout(() => { dispatch(hideToast(t.id)); delete timersRef.current[t.id]; }, 3000); } }}
        >
          <span>{t.message}</span>
          <button className="toast-close" aria-label="关闭通知" onClick={() => dispatch(hideToast(t.id))}>×</button>
        </div>
      ))}
    </div>
  );
}
