// 认证切片：保存令牌、邮箱与登录状态
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import * as api from '../services/authService.js';

export interface AuthState {
  accessToken?: string;
  refreshToken?: string;
  email?: string;
  displayName?: string;
  loading: boolean;
  error?: string;
}

const TOK_KEY = 'daypath_auth_tokens_v1';

function loadTokens(): Partial<AuthState> {
  try {
    const raw = localStorage.getItem(TOK_KEY);
    if (!raw) return {};
    const { accessToken, refreshToken, email, displayName } = JSON.parse(raw);
    return { accessToken, refreshToken, email, displayName };
  } catch {
    return {};
  }
}

function saveTokens(state: Partial<AuthState>) {
  const { accessToken, refreshToken, email, displayName } = state;
  localStorage.setItem(TOK_KEY, JSON.stringify({ accessToken, refreshToken, email, displayName }));
}

const initialState: AuthState = { loading: false, ...loadTokens() } as AuthState;

export const doRegister = createAsyncThunk(
  'auth/register',
  async (data: { email: string; password: string; displayName: string }) => {
    const tokens = await api.register(data);
    return { ...tokens, email: data.email, displayName: data.displayName };
  }
);

export const doLogin = createAsyncThunk('auth/login', async (data: { email: string; password: string }) => {
  const tokens = await api.login(data);
  return { ...tokens, email: data.email };
});

export const doRefresh = createAsyncThunk('auth/refresh', async (refreshToken: string) => {
  const tokens = await api.refresh(refreshToken);
  return tokens;
});

const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.accessToken = undefined;
      state.refreshToken = undefined;
      state.email = undefined;
      state.displayName = undefined;
      state.error = undefined;
      localStorage.removeItem(TOK_KEY);
      // 清理离线队列（避免登出后重放他人写操作）
      try { localStorage.removeItem('daypath_offline_ops_v1'); } catch {}
    },
  },
  extraReducers: builder => {
    builder
      .addCase(doRegister.pending, s => {
        s.loading = true;
        s.error = undefined;
      })
      .addCase(doRegister.fulfilled, (s, a: PayloadAction<any>) => {
        s.loading = false;
        s.accessToken = a.payload.accessToken;
        s.refreshToken = a.payload.refreshToken;
        s.email = a.payload.email;
        s.displayName = a.payload.displayName;
        saveTokens(s);
      })
      .addCase(doRegister.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      })
      .addCase(doLogin.pending, s => {
        s.loading = true;
        s.error = undefined;
      })
      .addCase(doLogin.fulfilled, (s, a: PayloadAction<any>) => {
        s.loading = false;
        s.accessToken = a.payload.accessToken;
        s.refreshToken = a.payload.refreshToken;
        s.email = a.payload.email;
        saveTokens(s);
      })
      .addCase(doLogin.rejected, (s, a) => {
        s.loading = false;
        s.error = a.error.message;
      })
      .addCase(doRefresh.fulfilled, (s, a: PayloadAction<any>) => {
        s.accessToken = a.payload.accessToken;
        s.refreshToken = a.payload.refreshToken;
        saveTokens(s);
      });
  },
});

export const { logout } = slice.actions;
export default slice.reducer;
