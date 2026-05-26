import { getDatabase, now, today, ensureFocusSession } from '../database';
import { Task, Pomodoro, FocusSession } from '../types';

export const TaskDB = {
  async list(status?: 'active' | 'completed'): Promise<Task[]> {
    const db = await getDatabase();
    let query: string;
    if (status === 'active') {
      query = 'SELECT * FROM tasks WHERE is_completed = 0 ORDER BY created_at DESC';
    } else if (status === 'completed') {
      query = 'SELECT * FROM tasks WHERE is_completed = 1 ORDER BY completed_at DESC';
    } else {
      query = 'SELECT * FROM tasks ORDER BY is_completed ASC, created_at DESC';
    }
    return await db.getAllAsync<Task>(query);
  },

  async create(title: string, description: string | null, priority: string, dueDate: string | null): Promise<number> {
    const db = await getDatabase();
    const result = await db.runAsync(
      'INSERT INTO tasks (title, description, priority, due_date) VALUES (?, ?, ?, ?)',
      title, description, priority, dueDate
    );
    return result.lastInsertRowId;
  },

  async update(id: number, title: string, description: string | null, priority: string, dueDate: string | null): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE tasks SET title = ?, description = ?, priority = ?, due_date = ? WHERE id = ?',
      title, description, priority, dueDate, id
    );
  },

  async remove(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM tasks WHERE id = ?', id);
  },

  async toggle(id: number): Promise<boolean> {
    const db = await getDatabase();
    const task = await db.getFirstAsync<Task>('SELECT * FROM tasks WHERE id = ?', id);
    if (!task) return false;
    const newCompleted = task.is_completed ? 0 : 1;
    const completedAt = newCompleted ? now() : null;
    await db.runAsync(
      'UPDATE tasks SET is_completed = ?, completed_at = ? WHERE id = ?',
      newCompleted, completedAt, id
    );
    return newCompleted === 1;
  },
};

export const PomodoroDB = {
  // 获取当前正在进行的番茄钟
  async getCurrent(): Promise<Pomodoro | null> {
    const db = await getDatabase();
    return await db.getFirstAsync<Pomodoro>(
      "SELECT * FROM pomodoros WHERE status IN ('running','paused') ORDER BY id DESC LIMIT 1"
    );
  },

  async start(duration: number, breakMinutes: number): Promise<number> {
    const db = await getDatabase();
    const time = now();
    const result = await db.runAsync(
      'INSERT INTO pomodoros (duration_minutes, break_minutes, status, started_at) VALUES (?, ?, ?, ?)',
      duration, breakMinutes, 'running', time
    );
    return result.lastInsertRowId;
  },

  async pause(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync("UPDATE pomodoros SET status = 'paused' WHERE id = ?", id);
  },

  async resume(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync("UPDATE pomodoros SET status = 'running' WHERE id = ?", id);
  },

  async stop(id: number, completed: boolean): Promise<void> {
    const db = await getDatabase();
    const status = completed ? 'completed' : 'cancelled';
    await db.runAsync(
      'UPDATE pomodoros SET status = ?, completed_at = ? WHERE id = ?',
      status, now(), id
    );

    // 如果完成了，更新 FocusSession
    if (completed) {
      await ensureFocusSession();
      const pomo = await db.getFirstAsync<Pomodoro>('SELECT duration_minutes FROM pomodoros WHERE id = ?', id);
      if (pomo) {
        await db.execAsync(`
          UPDATE focus_sessions 
          SET total_minutes = total_minutes + ${pomo.duration_minutes},
              completed_pomodoros = completed_pomodoros + 1
          WHERE session_date = '${today()}'
        `);
      }
    }
  },

  async getStats(): Promise<FocusSession | null> {
    const db = await getDatabase();
    await ensureFocusSession();
    return await db.getFirstAsync<FocusSession>(
      'SELECT * FROM focus_sessions WHERE session_date = ?',
      today()
    );
  },
};