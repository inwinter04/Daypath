// Redux切片：仪表盘 today 概览
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { getToday } from '../services/dashboardService.js';

interface TodayState {
  tasks: any[];
  habits: any[];
  completionRate: number;
  loading: boolean;
  error?: string;
}

const initialState: TodayState = { tasks: [], habits: [], completionRate: 0, loading: false };

export const fetchToday = createAsyncThunk('dashboard/fetchToday', async () => {
  return getToday();
});

const slice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchToday.pending, state => { state.loading = true; })
      .addCase(fetchToday.fulfilled, (state, action: PayloadAction<any>) => {
        state.loading = false;
        state.tasks = action.payload.tasks || [];
        state.habits = action.payload.habits || [];
        state.completionRate = action.payload.completionRate || 0;
      })
      .addCase(fetchToday.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

export default slice.reducer;
