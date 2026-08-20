import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import NewsDetailPage from '@/pages/news/detail';

const mocks = vi.hoisted(() => ({
  fetchArticleDetail: vi.fn(),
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
  fetchArticleDetail: mocks.fetchArticleDetail,
}));

const article = {
  id: 'article/01',
  type: 'normal',
  title: 'Tin hoạt động Phường Tùng Thiện',
  author: 'UBND Phường Tùng Thiện',
  description: 'Thông tin hoạt động mới nhất.',
  coverImage: 'https://example.com/cover.jpg',
  status: 'show',
  body: [
    {
      type: 'text' as const,
      content: '<p>Nội dung an toàn</p><script>window.bad = true</script>',
    },
    {
      type: 'image' as const,
      url: 'https://example.com/article-image.jpg',
      caption: 'Ảnh hoạt động',
    },
  ],
  total_view: 1250,
  total_share: 2,
  total_like: 3,
  total_comment: 4,
  share_url: 'https://officialaccount.me/article/01',
};

describe('NewsDetailPage', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/news-detail?id=article%2F01');
    mocks.fetchArticleDetail.mockResolvedValue(article);
  });

  it('loads and safely renders the OA article inside the Mini App', async () => {
    render(<NewsDetailPage />);

    expect(screen.getByRole('status', { name: 'Đang tải bài viết' })).toBeTruthy();
    await waitFor(() => {
      expect(mocks.fetchArticleDetail).toHaveBeenCalledWith('article/01');
    });

    expect(
      await screen.findByRole('heading', { name: 'Tin hoạt động Phường Tùng Thiện' })
    ).toBeTruthy();
    expect(screen.getByText('Nội dung an toàn')).toBeTruthy();
    expect(document.querySelector('script')).toBeNull();
    expect(screen.getByRole('img', { name: 'Ảnh hoạt động' })).toBeTruthy();
    expect(screen.getByText('1.250 lượt xem')).toBeTruthy();
  });

  it('provides the standard back button in the page header', async () => {
    render(<NewsDetailPage />);
    await screen.findByRole('heading', { name: article.title });

    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));

    expect(mocks.navigate).toHaveBeenCalledWith(-1);
  });

  it('shows an error state when the URL has no article id', async () => {
    window.history.replaceState({}, '', '/news-detail');

    render(<NewsDetailPage />);

    expect(screen.getByRole('alert').textContent).toContain('Không tìm thấy bài viết.');
    expect(mocks.fetchArticleDetail).not.toHaveBeenCalled();
  });
});
