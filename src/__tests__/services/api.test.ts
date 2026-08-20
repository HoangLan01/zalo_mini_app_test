/**
 * Unit tests for api.ts service
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.stubEnv('VITE_API_URL', 'http://localhost:3001');
vi.stubEnv('VITE_ENABLE_DEV_AUTH', 'true');

// Mock zaloHelper before importing api
vi.mock('@/utils/zaloHelper', () => ({
  getZaloAccessToken: vi.fn().mockResolvedValue(null),
  logDevError: vi.fn(),
}));

// Setup fetch mock
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('api service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetch.mockReset();
    localStorage.clear();
  });

  describe('apiCall', () => {
    it('should auto-login with dev-login when no Zalo token available', async () => {
      // First call: dev-login returns token
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { token: 'dev-jwt-token' },
        }),
      });

      // Second call: the actual API call
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { items: ['test'] },
        }),
      });

      const { apiCall } = await import('@/services/api');
      const result = await apiCall('/api/test');

      expect(result).toEqual({ items: ['test'] });
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });

    it('should retry on 401 response', async () => {
      // Set up initial token
      localStorage.setItem('mini_app_jwt', 'expired-token');

      // First call: returns 401
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        json: async () => ({
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Token expired' },
        }),
      });

      // Second call: dev-login for new token
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { token: 'new-jwt-token' },
        }),
      });

      // Third call: retry the original request
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { result: 'ok' },
        }),
      });

      const { apiCall } = await import('@/services/api');
      const result = await apiCall('/api/protected');

      expect(result).toEqual({ result: 'ok' });
    });
  });

  describe('clearApiToken', () => {
    it('should remove JWT from localStorage', async () => {
      localStorage.setItem('mini_app_jwt', 'some-token');

      const { clearApiToken } = await import('@/services/api');
      clearApiToken();

      expect(localStorage.getItem('mini_app_jwt')).toBeNull();
    });
  });

  describe('fetchArticles', () => {
    it('should fetch public articles without an authorization header', async () => {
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
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: { articles, total: 1 },
        }),
      });

      const { fetchArticles } = await import('@/services/api');
      const result = await fetchArticles(5, 3);

      expect(result).toEqual({ articles, total: 1 });
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/api/articles?offset=5&limit=3');
    });

    it('should use the common API error message', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({
          success: false,
          error: { code: 'UPSTREAM_ERROR', message: 'Không thể tải bài viết' },
        }),
      });

      const { fetchArticles } = await import('@/services/api');

      await expect(fetchArticles()).rejects.toThrow('Không thể tải bài viết');
    });
  });

  describe('fetchArticleDetail', () => {
    it('should fetch an encoded public article id', async () => {
      const article = {
        id: 'article/01',
        type: 'normal',
        title: 'Tin chi tiết',
        author: '',
        description: '',
        coverImage: '',
        status: 'show',
        body: [],
        total_view: 0,
        total_share: 0,
        total_like: 0,
        total_comment: 0,
        share_url: '',
      };
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: article }),
      });

      const { fetchArticleDetail } = await import('@/services/api');
      await expect(fetchArticleDetail('article/01')).resolves.toEqual(article);
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:3001/api/articles/article%2F01');
    });
  });

  describe('uploadFeedbackImages', () => {
    it('should return empty array for empty input', async () => {
      const { uploadFeedbackImages } = await import('@/services/api');
      const result = await uploadFeedbackImages([]);

      expect(result).toEqual([]);
    });
  });
});
