// 主题工具：读取/保存并应用 data-theme
const THEME_KEY = 'daypath_theme_v1';
export type ThemeMode = 'light' | 'auto';

export function loadTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(THEME_KEY) as ThemeMode | null;
    return (v === 'light' || v === 'auto') ? v : 'light';
  } catch {
    return 'auto';
  }
}

export function saveTheme(mode: ThemeMode) {
  try { localStorage.setItem(THEME_KEY, mode); } catch {}
}

export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === 'auto') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', 'light');
  }
}
