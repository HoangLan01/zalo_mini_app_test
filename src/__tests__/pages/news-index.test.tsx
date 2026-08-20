import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import NewsIndexPage from '@/pages/news';
import { Article } from '@/services/api';

const mocks = vi.hoisted(() => ({
  fetchArticles: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('zmp-ui', () => ({
  Page: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Box: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Text: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props}>{children}</p>
  ),
  useNavigate: () => mocks.navigate,
}));

vi.mock('@/services/api', () => ({
  fetchArticles: mocks.fetchArticles,
}));

const makeArticle = (id: string): Article => ({
  id,
  title: `Bài viết ${id}`,
  description: '',
  thumb: `https://example.com/${id}.jpg`,
  share_url: `https://officialaccount.me/${id}`,
  status: 1,
  total_view: 1,
  created_date: Date.UTC(2026, 7, 19),
  updated_date: Date.UTC(2026, 7, 19),
});

describe('NewsIndexPage', () => {
  beforeEach(() => {
    mocks.fetchArticles.mockReset();
    mocks.fetchArticles
      .mockResolvedValueOnce({ articles: [makeArticle('1'), makeArticle('2')], total: 3 })
      .mockResolvedValueOnce({ articles: [makeArticle('3')], total: 3 });
  });

  it('loads older OA articles page by page until the full history is visible', async () => {
    render(<NewsIndexPage />);

    expect(screen.getByRole('status', { name: 'Đang tải danh sách tin tức' })).toBeTruthy();
    expect(await screen.findByRole('button', { name: 'Mở bài viết: Bài viết 1' })).toBeTruthy();
    expect(mocks.fetchArticles).toHaveBeenCalledWith(0, 10);
    expect(screen.getByText('3 bài viết')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Xem thêm bài cũ' }));
    await waitFor(() => {
      expect(mocks.fetchArticles).toHaveBeenLastCalledWith(2, 10);
      expect(screen.getAllByRole('button', { name: /Mở bài viết:/ })).toHaveLength(3);
    });
    expect(screen.getByText('Đã hiển thị toàn bộ 3 bài viết.')).toBeTruthy();
  });

  it('opens an archive item in the internal article reader', async () => {
    render(<NewsIndexPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Mở bài viết: Bài viết 1' }));

    expect(mocks.navigate).toHaveBeenCalledWith('/news-detail?id=1');
  });
});
