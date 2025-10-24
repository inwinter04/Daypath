// 应用根组件：全新布局（侧边栏 + 顶部栏）与路由容器
import React from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, ListTodo, Repeat, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import TaskPage from './pages/TaskPage.js';
import HabitPage from './pages/HabitPage.js';
import DashboardPage from './pages/DashboardPage.js';
import LoginPage from './pages/LoginPage.js';
import RegisterPage from './pages/RegisterPage.js';
import './styles.css';
import { useAppDispatch, useAppSelector } from './hooks.js';
import { logout } from './store/authSlice.js';
import ToastContainer from './components/Toast.js';
// 移除主题切换相关依赖

// 顶部栏（显示当前页面标题与右侧操作）
// 顶部栏：显示当前页面标题与右侧操作（含默认与登录/注册标题）
function TopBar() {
  const loc = useLocation();
  const titleMap: { prefix: string; title: string }[] = [
    { prefix: '/dashboard', title: '仪表盘' },
    { prefix: '/tasks', title: '任务' },
    { prefix: '/habits', title: '习惯' },
    { prefix: '/login', title: '登录' },
    { prefix: '/register', title: '注册' },
  ];
  const title = titleMap.find(m => loc.pathname.startsWith(m.prefix))?.title || 'Daypath';
  return (
    <div className="topbar">
      <div className="topbar-inner container">
        <div className="topbar-title" aria-live="polite">{title}</div>
        <div className="topbar-actions">
          <AuthBadge />
        </div>
      </div>
    </div>
  );
}

// 侧边栏导航
// 侧边栏导航（使用 NavLink 精准高亮/辅助功能）
// 侧边栏导航：支持折叠与图标化
function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside className={collapsed ? 'sidebar collapsed' : 'sidebar'}>
      <div className="brand-row" style={{ justifyContent: 'space-between' }}>
        <div className="brand">Daypath</div>
        <button className="btn btn-ghost" aria-label={collapsed ? '展开侧边栏' : '折叠侧边栏'} onClick={onToggle} style={{ height: 32, padding: '0 10px' }}>
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
      <nav className="side-nav" aria-label="主导航">
        <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
          <LayoutDashboard size={18} />
          <span className="label">仪表盘</span>
        </NavLink>
        <NavLink to="/tasks" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
          <ListTodo size={18} />
          <span className="label">任务</span>
        </NavLink>
        <NavLink to="/habits" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
          <Repeat size={18} />
          <span className="label">习惯</span>
        </NavLink>
      </nav>
    </aside>
  );
}


// 登录状态徽章与退出
function AuthBadge() {
  const auth = useAppSelector(s => (s as any).auth);
  const dispatch = useAppDispatch();
  return (
    <div className="auth-badge">
      {!auth.accessToken ? (
        <>
          <Link className="btn btn-ghost" to="/login">登录</Link>
          <Link className="btn" to="/register">注册</Link>
        </>
      ) : (
        <>
          <span className="nav-link" aria-label="当前用户">{auth.displayName || auth.email}</span>
          <button className="btn btn-ghost" onClick={() => { dispatch(logout()); window.location.href = '/login'; }}>退出</button>
        </>
      )}
    </div>
  );
}

// 路由守卫
function RequireAuth({ children }: { children: React.ReactNode }) {
  const auth = useAppSelector(s => (s as any).auth);
  if (!auth.accessToken) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

// 应用壳：在内部使用 useLocation 以实现路由过渡动画
import { AnimatePresence, motion } from 'framer-motion';

function AppShell() {
  const location = useLocation();
  const [collapsed, setCollapsed] = React.useState(() => {
    try { return localStorage.getItem('sidebar_collapsed') === '1'; } catch { return false; }
  });
  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem('sidebar_collapsed', next ? '1' : '0'); } catch {}
  };
  
  // 判断是否是登录/注册页面
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  
  // 如果是登录/注册页面，不显示侧边栏和顶部栏
  if (isAuthPage) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={location.key}
          className="route"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          <Routes location={location}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
    );
  }
  
  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar collapsed={collapsed} onToggle={toggleCollapsed} />
      <div className="main-area">
        <TopBar />
        <div className={`content ${collapsed ? 'content-centered' : 'container'}`}>
          {/* 路由淡入过渡：延迟与层级（framer-motion） */}
          <AnimatePresence mode="wait">
            <motion.div
              key={location.key}
              className="route"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Routes location={location}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
                <Route path="/tasks" element={<RequireAuth><TaskPage /></RequireAuth>} />
                <Route path="/habits" element={<RequireAuth><HabitPage /></RequireAuth>} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
      <ToastContainer />
    </BrowserRouter>
  );
}
