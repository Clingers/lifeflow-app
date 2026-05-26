import { getDatabase, now } from '../database';
import { Memo } from '../types';

export const MemoDB = {
  // 获取列表
  async list(tag?: string): Promise<Memo[]> {
    const db = await getDatabase();
    if (tag) {
      return await db.getAllAsync<Memo>(
        'SELECT * FROM memos WHERE is_deleted = 0 AND tags LIKE ? ORDER BY is_pinned DESC, updated_at DESC',
        `%${tag}%`
      );
    }
    return await db.getAllAsync<Memo>(
      'SELECT * FROM memos WHERE is_deleted = 0 ORDER BY is_pinned DESC, updated_at DESC'
    );
  },

  // 搜索
  async search(query: string): Promise<Memo[]> {
    const db = await getDatabase();
    return await db.getAllAsync<Memo>(
      `SELECT * FROM memos 
       WHERE is_deleted = 0 
       AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)
       ORDER BY updated_at DESC`,
      `%${query}%`,
      `%${query}%`,
      `%${query}%`
    );
  },

  // 获取单条
  async get(id: number): Promise<Memo | null> {
    const db = await getDatabase();
    return await db.getFirstAsync<Memo>(
      'SELECT * FROM memos WHERE id = ? AND is_deleted = 0',
      id
    );
  },

  // 创建
  async create(title: string, content: string, tags: string): Promise<number> {
    const db = await getDatabase();
    const time = now();
    const result = await db.runAsync(
      'INSERT INTO memos (title, content, tags, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      title,
      content,
      tags,
      time,
      time
    );
    return result.lastInsertRowId;
  },

  // 更新
  async update(id: number, title: string, content: string, tags: string, is_pinned: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE memos SET title = ?, content = ?, tags = ?, is_pinned = ?, updated_at = ? WHERE id = ?',
      title,
      content,
      tags,
      is_pinned,
      now(),
      id
    );
  },

  // 删除（软删除）
  async remove(id: number): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE memos SET is_deleted = 1, updated_at = ? WHERE id = ?',
      now(),
      id
    );
  },

  // 切换置顶
  async togglePin(id: number): Promise<void> {
    const db = await getDatabase();
    const memo = await db.getFirstAsync<Memo>('SELECT is_pinned FROM memos WHERE id = ?', id);
    if (memo) {
      await db.runAsync(
        'UPDATE memos SET is_pinned = ?, updated_at = ? WHERE id = ?',
        memo.is_pinned ? 0 : 1,
        now(),
        id
      );
    }
  },
};