// UI 切片：全局 Toast 通知
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ToastItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

interface UiState {
  toasts: ToastItem[];
}

const initialState: UiState = { toasts: [] };

const slice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast(state, action: PayloadAction<{ type?: ToastItem['type']; message: string }>) {
      const { type = 'info', message } = action.payload;
      state.toasts.push({ id: Math.random().toString(36).slice(2), type, message });
    },
    hideToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
    clearToasts(state) {
      state.toasts = [];
    },
  },
});

export const { showToast, hideToast, clearToasts } = slice.actions;
export default slice.reducer;
