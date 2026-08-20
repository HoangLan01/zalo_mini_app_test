import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useNewsStore } from '@/store/newsStore';

vi.mock('@/services/api', () => ({
  fetchArticles: vi.fn(),
}));

import { fetchArticles } from '@/services/api';

describe('useNewsStore', () => {
  beforeEach(() => {
    useNewsStore.setState({
      articles: [],
      isLoading: false,
      error: null,
    });
    vi.clearAllMocks();
  });

  it('should have the expected initial state', () => {
    const state = useNewsStore.getState();

    expect(state.articles).toEqual([]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should fetch and cache the first ten articles', async () => {
    const articles = [
      {
        id: 'article-1',
        title: 'Tin mới',
        description: 'Nội dung tóm tắt',
        thumb: 'https://example.com/thumb.jpg',
        share_url: 'https://zalo.me/article-1',
        status: 1,
        total_view: 12,
        created_date: 1,
        updated_date: 2,
      },
    ];
    vi.mocked(fetchArticles).mockResolvedValueOnce({ articles, total: 1 });

    await useNewsStore.getState().fetchArticles();

    const state = useNewsStore.getState();
    expect(fetchArticles).toHaveBeenCalledWith(0, 10);
    expect(state.articles).toEqual(articles);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should clear an old error when a new request starts', async () => {
    let resolveRequest: ((value: { articles: []; total: number }) => void) | undefined;
    vi.mocked(fetchArticles).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        })
    );
    useNewsStore.setState({ error: 'Lỗi cũ' });

    const request = useNewsStore.getState().fetchArticles();

    expect(useNewsStore.getState().isLoading).toBe(true);
    expect(useNewsStore.getState().error).toBeNull();

    resolveRequest?.({ articles: [], total: 0 });
    await request;
  });

  it('should expose an Error message and keep cached articles after failure', async () => {
    const cachedArticle = {
      id: 'cached-article',
      title: 'Tin đã tải',
      description: 'Nội dung cũ',
      thumb: 'https://example.com/cached.jpg',
      share_url: 'https://zalo.me/cached',
      status: 1,
      total_view: 5,
      created_date: 1,
      updated_date: 2,
    };
    useNewsStore.setState({ articles: [cachedArticle] });
    vi.mocked(fetchArticles).mockRejectedValueOnce(new Error('Mất kết nối'));

    await useNewsStore.getState().fetchArticles();

    const state = useNewsStore.getState();
    expect(state.articles).toEqual([cachedArticle]);
    expect(state.error).toBe('Mất kết nối');
    expect(state.isLoading).toBe(false);
  });

  it('should use the fallback message for a non-Error rejection', async () => {
    vi.mocked(fetchArticles).mockRejectedValueOnce('failed');

    await useNewsStore.getState().fetchArticles();

    expect(useNewsStore.getState().error).toBe('Không thể tải tin tức');
    expect(useNewsStore.getState().isLoading).toBe(false);
  });
});
