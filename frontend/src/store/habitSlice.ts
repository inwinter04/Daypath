// Redux切片：习惯
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { HabitDTO, HabitCompletionDTO } from '../../../shared/lib/types.js';
import * as api from '../services/habitService.js';

interface HabitState {
  items: HabitDTO[];
  loading: boolean;
  error?: string;
  filter: 'all' | 'active' | 'paused' | 'archived';
  editingHabit: HabitDTO | null; // 正在编辑的习惯
  viewingHistory: { habitId: string; habitName: string } | null; // 正在查看历史的习惯
  completions: Record<string, HabitCompletionDTO[]>; // 打卡历史缓存
}

const initialState: HabitState = {
  items: [],
  loading: false,
  filter: 'all',
  editingHabit: null,
  viewingHistory: null,
  completions: {},
};

// 异步操作
export const fetchHabits = createAsyncThunk('habits/fetch', async () => api.listHabits());

export const addHabit = createAsyncThunk(
  'habits/add',
  async (data: {
    name: string;
    description?: string;
    frequency: 'daily' | 'weekly' | 'custom';
    targetDays?: number[];
    color?: string;
    icon?: string;
  }) => api.createHabit(data)
);

export const updateHabitDetails = createAsyncThunk(
  'habits/update',
  async (data: {
    id: string;
    updates: {
      name?: string;
      description?: string;
      frequency?: 'daily' | 'weekly' | 'custom';
      targetDays?: number[];
      status?: 'active' | 'paused' | 'archived';
      archived?: boolean;
      color?: string;
      icon?: string;
    };
  }) => api.updateHabit(data.id, data.updates)
);

export const removeHabit = createAsyncThunk('habits/remove', async (id: string) => {
  await api.deleteHabit(id);
  return id;
});

export const doCompleteHabit = createAsyncThunk(
  'habits/complete',
  async ({ id, notes }: { id: string; notes?: string }) => api.completeHabit(id, notes)
);

export const doUncompleteHabit = createAsyncThunk(
  'habits/uncomplete',
  async ({ id, date }: { id: string; date: string }) => api.uncompleteHabit(id, date)
);

export const fetchCompletions = createAsyncThunk(
  'habits/fetchCompletions',
  async (habitId: string) => {
    const completions = await api.getCompletions(habitId);
    return { habitId, completions };
  }
);

const slice = createSlice({
  name: 'habits',
  initialState,
  reducers: {
    // 设置过滤状态
    setFilter(state, action: PayloadAction<'all' | 'active' | 'paused' | 'archived'>) {
      state.filter = action.payload;
    },
    // 设置编辑中的习惯
    setEditingHabit(state, action: PayloadAction<HabitDTO | null>) {
      state.editingHabit = action.payload;
    },
    // 设置查看历史的习惯
    setViewingHistory(state, action: PayloadAction<{ habitId: string; habitName: string } | null>) {
      state.viewingHistory = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchHabits.pending, state => {
        state.loading = true;
      })
      .addCase(fetchHabits.fulfilled, (state, action: PayloadAction<HabitDTO[]>) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchHabits.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addHabit.fulfilled, (state, action: PayloadAction<HabitDTO>) => {
        state.items.push(action.payload);
      })
      .addCase(updateHabitDetails.fulfilled, (state, action: PayloadAction<HabitDTO>) => {
        const idx = state.items.findIndex(h => h.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        if (state.editingHabit?.id === action.payload.id) state.editingHabit = null;
      })
      .addCase(removeHabit.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter(h => h.id !== action.payload);
      })
      .addCase(doCompleteHabit.fulfilled, (state, action: PayloadAction<HabitDTO>) => {
        const idx = state.items.findIndex(h => h.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(doUncompleteHabit.fulfilled, (state, action: PayloadAction<HabitDTO>) => {
        const idx = state.items.findIndex(h => h.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(fetchCompletions.fulfilled, (state, action) => {
        state.completions[action.payload.habitId] = action.payload.completions;
      });
  },
});

export const { setFilter, setEditingHabit, setViewingHistory } = slice.actions;
export default slice.reducer;
