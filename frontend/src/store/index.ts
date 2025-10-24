// 全局Store：汇总任务与习惯
import { configureStore } from '@reduxjs/toolkit';
import taskReducer from './taskSlice.js';
import habitReducer from './habitSlice.js';
import authReducer from './authSlice.js';
import uiReducer from './uiSlice.js';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    tasks: taskReducer,
    habits: habitReducer,
    dashboard: (await import('./dashboardSlice.js')).default,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
