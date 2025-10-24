// 
// 
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TaskDTO } from '../../../shared/lib/types.js';
import * as api from '../services/taskService.js';

export interface TaskState {
  items: TaskDTO[];
  loading: boolean;
  error?: string;
  filter: 'all' | 'active' | 'completed' | 'archived';
  sortBy: 'createdAt' | 'dueDate' | 'priority';
  selectedIds: string[];
  selectedTags: string[]; // 标签过滤
  showArchived: boolean; // 是否显示已归档
  editingTask: TaskDTO | null; // 当前编辑的任务
}

const initialState: TaskState = {
  items: [],
  loading: false,
  filter: 'all',
  sortBy: 'createdAt',
  selectedIds: [],
  selectedTags: [],
  showArchived: false,
  editingTask: null,
};

export const fetchTasks = createAsyncThunk('tasks/fetch', async () => {
  return api.listTasks();
});

export const addTask = createAsyncThunk('tasks/add', async (data: { title: string; description?: string; dueDate?: string; priority?: 'low' | 'medium' | 'high' }) => {
  return api.createTask(data);
});

export const toggleTask = createAsyncThunk('tasks/toggle', async ({ id, completed }: { id: string; completed: boolean }) => {
  return api.updateTask(id, { completed });
});

export const removeTask = createAsyncThunk('tasks/remove', async (id: string) => {
  await api.deleteTask(id);
  return id;
});

export const updateTaskDetails = createAsyncThunk(
  'tasks/update',
  async (data: { id: string; updates: Partial<Pick<TaskDTO, 'title' | 'description' | 'dueDate' | 'priority' | 'tags'>> }) => {
    return api.updateTask(data.id, data.updates);
  }
);

export const archiveTask = createAsyncThunk('tasks/archive', async (id: string) => {
  return api.updateTask(id, { archived: true } as any);
});

export const bulkArchiveTasks = createAsyncThunk('tasks/bulkArchive', async (ids: string[]) => {
  await Promise.all(ids.map(id => api.updateTask(id, { archived: true } as any)));
  return ids;
});

const slice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    // 设置过滤状态
    setFilter(state, action: PayloadAction<'all' | 'active' | 'completed' | 'archived'>) {
      state.filter = action.payload;
    },
    // 设置排序字段
    setSortBy(state, action: PayloadAction<'createdAt' | 'dueDate' | 'priority'>) {
      state.sortBy = action.payload;
    },
    // 选中/取消选中某任务（用于批量操作）
    toggleSelect(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.selectedIds = state.selectedIds.includes(id)
        ? state.selectedIds.filter(x => x !== id)
        : [...state.selectedIds, id];
    },
    // 批量清空选择
    clearSelection(state) {
      state.selectedIds = [];
    },
    // 设置编辑中的任务
    setEditingTask(state, action: PayloadAction<TaskDTO | null>) {
      state.editingTask = action.payload;
    },
    // 切换标签过滤
    toggleTagFilter(state, action: PayloadAction<string>) {
      const tag = action.payload;
      state.selectedTags = state.selectedTags.includes(tag)
        ? state.selectedTags.filter(t => t !== tag)
        : [...state.selectedTags, tag];
    },
    // 清空标签过滤
    clearTagFilter(state) {
      state.selectedTags = [];
    },
    // 切换显示归档
    toggleShowArchived(state) {
      state.showArchived = !state.showArchived;
    },
    // 全选
    selectAll(state) {
      state.selectedIds = state.items.map(t => t.id);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchTasks.pending, state => {
        state.loading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action: PayloadAction<TaskDTO[]>) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(addTask.fulfilled, (state, action: PayloadAction<TaskDTO>) => {
        state.items.push(action.payload);
      })
      .addCase(toggleTask.fulfilled, (state, action: PayloadAction<TaskDTO>) => {
        const idx = state.items.findIndex(t => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(removeTask.fulfilled, (state, action: PayloadAction<string>) => {
        state.items = state.items.filter(t => t.id !== action.payload);
        state.selectedIds = state.selectedIds.filter(id => id !== action.payload);
      })
      .addCase(updateTaskDetails.fulfilled, (state, action: PayloadAction<TaskDTO>) => {
        const idx = state.items.findIndex(t => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        if (state.editingTask?.id === action.payload.id) state.editingTask = null;
      })
      .addCase(archiveTask.fulfilled, (state, action: PayloadAction<TaskDTO>) => {
        const idx = state.items.findIndex(t => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(bulkArchiveTasks.fulfilled, (state, action: PayloadAction<string[]>) => {
        action.payload.forEach(id => {
          const idx = state.items.findIndex(t => t.id === id);
          if (idx !== -1) (state.items[idx] as any).archived = true;
        });
        state.selectedIds = [];
      });
  },
});

export const {
  setFilter,
  setSortBy,
  toggleSelect,
  clearSelection,
  setEditingTask,
  toggleTagFilter,
  clearTagFilter,
  toggleShowArchived,
  selectAll,
} = slice.actions;
export default slice.reducer;
