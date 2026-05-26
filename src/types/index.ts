// 备忘录类型
export interface Memo {
  id: number;
  title: string;
  content: string;
  tags: string;
  is_pinned: number; // SQLite 没有 bool，用 0/1
  created_at: string;
  updated_at: string;
}

// 任务类型
export interface Task {
  id: number;
  title: string;
  description: string | null;
  priority: 'high' | 'medium' | 'low';
  is_completed: number;
  due_date: string | null;
  created_at: string;
  completed_at: string | null;
}

// 番茄钟类型
export interface Pomodoro {
  id: number;
  duration_minutes: number;
  break_minutes: number;
  status: 'running' | 'paused' | 'completed' | 'cancelled';
  started_at: string | null;
  completed_at: string | null;
}

// 专注统计
export interface FocusSession {
  id: number;
  session_date: string;
  total_minutes: number;
  completed_pomodoros: number;
}

// 导航类型
export type RootTabParamList = {
  Home: undefined;
  Memos: undefined;
  Timer: undefined;
  Tasks: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  MemoDetail: { memoId: number };
  MemoEdit: { memoId?: number };
  TaskDetail: { taskId: number };
};