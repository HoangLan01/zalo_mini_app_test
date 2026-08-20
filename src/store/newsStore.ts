import { create } from 'zustand';
import { Article, fetchArticles } from '@/services/api';

interface NewsState {
  articles: Article[];
  isLoading: boolean;
  error: string | null;
  fetchArticles: () => Promise<void>;
}

export const useNewsStore = create<NewsState>((set) => ({
  articles: [],
  isLoading: false,
  error: null,

  fetchArticles: async () => {
    set({ isLoading: true, error: null });

    try {
      const data = await fetchArticles(0, 10);
      set({ articles: data.articles, isLoading: false });
    } catch (error: unknown) {
      set({
        error: error instanceof Error ? error.message : 'Không thể tải tin tức',
        isLoading: false,
      });
    }
  },
}));
