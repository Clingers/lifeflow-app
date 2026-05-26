import { create } from 'zustand';
import { Memo } from '../types';
import { MemoDB } from '../database/memoDB';

interface MemoStore {
  memos: Memo[];
  loading: boolean;
  loadMemos: (tag?: string) => Promise<void>;
  searchMemos: (query: string) => Promise<void>;
  createMemo: (title: string, content: string, tags: string) => Promise<number>;
  updateMemo: (id: number, title: string, content: string, tags: string, isPinned: number) => Promise<void>;
  deleteMemo: (id: number) => Promise<void>;
  togglePin: (id: number) => Promise<void>;
}

export const useMemoStore = create<MemoStore>((set, get) => ({
  memos: [],
  loading: false,

  loadMemos: async (tag?: string) => {
    set({ loading: true });
    const memos = await MemoDB.list(tag);
    set({ memos, loading: false });
  },

  searchMemos: async (query: string) => {
    set({ loading: true });
    const memos = await MemoDB.search(query);
    set({ memos, loading: false });
  },

  createMemo: async (title, content, tags) => {
    const id = await MemoDB.create(title, content, tags);
    await get().loadMemos();
    return id;
  },

  updateMemo: async (id, title, content, tags, isPinned) => {
    await MemoDB.update(id, title, content, tags, isPinned);
    await get().loadMemos();
  },

  deleteMemo: async (id) => {
    await MemoDB.remove(id);
    await get().loadMemos();
  },

  togglePin: async (id) => {
    await MemoDB.togglePin(id);
    await get().loadMemos();
  },
}));
