import { create } from 'zustand';
import { Task, Pomodoro, FocusSession } from '../types';
import { TaskDB, PomodoroDB } from '../database/taskDB';

interface TaskStore {
  tasks: Task[];
  loading: boolean;
  loadTasks: (status?: 'active' | 'completed') => Promise<void>;
  createTask: (title: string, description: string | null, priority: string, dueDate: string | null) => Promise<number>;
  toggleTask: (id: number) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  loading: false,

  loadTasks: async (status?) => {
    set({ loading: true });
    const tasks = await TaskDB.list(status);
    set({ tasks, loading: false });
  },

  createTask: async (title, description, priority, dueDate) => {
    const id = await TaskDB.create(title, description, priority, dueDate);
    await get().loadTasks();
    return id;
  },

  toggleTask: async (id) => {
    await TaskDB.toggle(id);
    await get().loadTasks();
  },

  deleteTask: async (id) => {
    await TaskDB.remove(id);
    await get().loadTasks();
  },
}));

interface PomodoroStore {
  currentPomodoro: Pomodoro | null;
  focusStats: FocusSession | null;
  remainingSeconds: number;
  isRunning: boolean;
  isBreak: boolean;
  timerRef: ReturnType<typeof setInterval> | null;
  
  loadCurrent: () => Promise<void>;
  loadStats: () => Promise<void>;
  startPomodoro: (duration: number, breakMinutes: number) => Promise<void>;
  pausePomodoro: () => Promise<void>;
  resumePomodoro: () => Promise<void>;
  stopPomodoro: (completed: boolean) => Promise<void>;
  tick: () => void;
  cleanup: () => void;
}

export const usePomodoroStore = create<PomodoroStore>((set, get) => ({
  currentPomodoro: null,
  focusStats: null,
  remainingSeconds: 25 * 60,
  isRunning: false,
  isBreak: false,
  timerRef: null,

  loadCurrent: async () => {
    const pomo = await PomodoroDB.getCurrent();
    if (pomo && pomo.started_at) {
      const started = new Date(pomo.started_at).getTime();
      const elapsed = Math.floor((Date.now() - started) / 1000);
      const total = pomo.duration_minutes * 60;
      const remaining = Math.max(0, total - elapsed);
      set({
        currentPomodoro: pomo,
        remainingSeconds: remaining,
        isRunning: pomo.status === 'running',
      });
    } else {
      set({ currentPomodoro: pomo, remainingSeconds: 25 * 60, isRunning: false });
    }
  },

  loadStats: async () => {
    const stats = await PomodoroDB.getStats();
    set({ focusStats: stats });
  },

  startPomodoro: async (duration, breakMinutes) => {
    const id = await PomodoroDB.start(duration, breakMinutes);
    const pomo = await PomodoroDB.getCurrent();
    set({
      currentPomodoro: pomo,
      remainingSeconds: duration * 60,
      isRunning: true,
      isBreak: false,
    });
  },

  pausePomodoro: async () => {
    const { currentPomodoro } = get();
    if (currentPomodoro) {
      await PomodoroDB.pause(currentPomodoro.id);
      set({ isRunning: false });
    }
  },

  resumePomodoro: async () => {
    const { currentPomodoro } = get();
    if (currentPomodoro) {
      await PomodoroDB.resume(currentPomodoro.id);
      set({ isRunning: true });
    }
  },

  stopPomodoro: async (completed) => {
    const { currentPomodoro } = get();
    if (currentPomodoro) {
      await PomodoroDB.stop(currentPomodoro.id, completed);
      set({
        currentPomodoro: null,
        remainingSeconds: 25 * 60,
        isRunning: false,
        isBreak: false,
      });
      await get().loadStats();
    }
  },

  tick: () => {
    const { remainingSeconds, isRunning } = get();
    if (!isRunning) return;
    if (remainingSeconds <= 1) {
      set({ remainingSeconds: 0, isRunning: false });
      const { currentPomodoro } = get();
      if (currentPomodoro) {
        PomodoroDB.stop(currentPomodoro.id, true);
        set({ currentPomodoro: null, remainingSeconds: 25 * 60 });
        get().loadStats();
      }
      return;
    }
    set({ remainingSeconds: remainingSeconds - 1 });
  },

  cleanup: () => {
    const { timerRef } = get();
    if (timerRef) {
      clearInterval(timerRef);
    }
  },
}));