import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewsSection } from '@/components/NewsSection';
import { Article } from '@/services/api';

const articles: Article[] = [
  {
    id: 'featured',
    title: 'Tin nổi bật',
    description: 'Nội dung tin nổi bật',
    thumb: 'https://example.com/featured.jpg',
    share_url: 'https://zalo.me/featured',
    status: 1,
    total_view: 10,
    created_date: Date.UTC(2026, 7, 14) / 1000,
    updated_date: Date.UTC(2026, 7, 14) / 1000,
  },
  {
    id: 'secondary',
    title: 'Tin tiếp theo',
    description: 'Nội dung tin tiếp theo',
    thumb: 'https://example.com/secondary.jpg',
    share_url: 'https://zalo.me/secondary',
    status: 1,
    total_view: 5,
    created_date: Date.UTC(2026, 7, 13),
    updated_date: Date.UTC(2026, 7, 13),
  },
  ...Array.from({ length: 8 }, (_, index) => ({
    id: `older-${index + 1}`,
    title: `Tin cũ ${index + 1}`,
    description: '',
    thumb: `https://example.com/older-${index + 1}.jpg`,
    share_url: `https://zalo.me/older-${index + 1}`,
    status: 1,
    total_view: index,
    created_date: Date.UTC(2026, 7, 12 - index),
    updated_date: Date.UTC(2026, 7, 12 - index),
  })),
];

describe('NewsSection', () => {
  const onOpenArticle = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('announces the loading state and renders skeleton placeholders', () => {
    const { container } = render(
      <NewsSection articles={[]} isLoading onOpenArticle={onOpenArticle} />
    );

    expect(screen.getByRole('status', { name: 'Đang tải tin tức' })).toBeTruthy();
    expect(container.querySelectorAll('.news-skeleton')).toHaveLength(3);
  });

  it('shows a truthful empty state instead of fabricated articles', () => {
    render(<NewsSection articles={[]} isLoading={false} onOpenArticle={onOpenArticle} />);

    expect(screen.getByRole('status').textContent).toContain('Chưa có tin tức mới');
    expect(screen.queryByRole('button', { name: /Mở bài viết:/ })).toBeNull();
  });

  it('renders the featured and row articles with accessible images and dates', () => {
    render(<NewsSection articles={articles} isLoading={false} onOpenArticle={onOpenArticle} />);

    expect(screen.getByRole('heading', { name: 'Tin tức tổng hợp' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Tin nổi bật' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Tin tiếp theo' })).toBeTruthy();
    expect(screen.getAllByText('14/08/2026')).toHaveLength(1);
    expect(screen.getAllByText('13/08/2026')).toHaveLength(1);
  });

  it('opens each OA article through the supplied internal navigation action', () => {
    render(<NewsSection articles={articles} isLoading={false} onOpenArticle={onOpenArticle} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mở bài viết: Tin nổi bật' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mở bài viết: Tin tiếp theo' }));

    expect(onOpenArticle.mock.calls.map(([article]) => article.id)).toEqual([
      'featured',
      'secondary',
    ]);
  });

  it('shows three articles by default and toggles up to ten articles', () => {
    render(<NewsSection articles={articles} isLoading={false} onOpenArticle={onOpenArticle} />);

    expect(screen.getAllByRole('button', { name: /Mở bài viết:/ })).toHaveLength(3);
    const expandButton = screen.getByRole('button', { name: 'Mở rộng' });
    expect(expandButton.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(expandButton);
    expect(screen.getAllByRole('button', { name: /Mở bài viết:/ })).toHaveLength(10);
    expect(screen.getByRole('button', { name: 'Thu gọn' }).getAttribute('aria-expanded')).toBe(
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Thu gọn' }));
    expect(screen.getAllByRole('button', { name: /Mở bài viết:/ })).toHaveLength(3);
  });

  it('calls the optional view-all action when provided', () => {
    const onViewAll = vi.fn();
    const { rerender } = render(
      <NewsSection
        articles={articles}
        isLoading={false}
        onOpenArticle={onOpenArticle}
        onViewAll={onViewAll}
      />
    );

    const enabledButton = screen.getByRole('button', { name: 'Xem tất cả' });
    expect(enabledButton.hasAttribute('disabled')).toBe(false);
    fireEvent.click(enabledButton);
    expect(onViewAll).toHaveBeenCalledTimes(1);

    rerender(<NewsSection articles={articles} isLoading={false} onOpenArticle={onOpenArticle} />);
    expect(screen.getByRole('button', { name: 'Xem tất cả' }).hasAttribute('disabled')).toBe(true);
  });
});
