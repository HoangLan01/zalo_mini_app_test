import React, { useCallback, useEffect, useState } from 'react';
import { Page, useNavigate } from 'zmp-ui';

import PageHeader from '@/components/PageHeader';
import { AppShell, ErrorState, LoadingState } from '@/components/ui';
import { Article, fetchArticles } from '@/services/api';

const PAGE_SIZE = 10;

const articleDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const formatArticleDate = (timestamp: number) => {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return 'Chưa cập nhật';
  const milliseconds = timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
  const date = new Date(milliseconds);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : articleDateFormatter.format(date);
};

const NewsIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const loadArticles = useCallback(async (offset: number) => {
    const isFirstPage = offset === 0;
    if (isFirstPage) setIsLoading(true);
    else setIsLoadingMore(true);
    setError('');

    try {
      const data = await fetchArticles(offset, PAGE_SIZE);
      setTotal(data.total);
      setArticles((current) => {
        const next = isFirstPage ? data.articles : [...current, ...data.articles];
        return Array.from(new Map(next.map((article) => [article.id, article])).values());
      });
    } catch (requestError: unknown) {
      setError(
        requestError instanceof Error ? requestError.message : 'Không thể tải danh sách tin tức.'
      );
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    void loadArticles(0);
  }, [loadArticles]);

  const hasMore = articles.length < total;

  return (
    <Page className="content-page news-archive-page">
      <AppShell
        header={<PageHeader title="Tất cả tin tức" subtitle="Zalo OA Phường Tùng Thiện" />}
        contentClassName="news-archive"
        contentLabel="Danh sách tất cả bài viết Zalo OA"
        reserveBottomNav={false}
      >
        <header className="news-archive__intro">
          <h1>Tin tức từ Zalo OA</h1>
          {!isLoading && !error && <p>{total.toLocaleString('vi-VN')} bài viết</p>}
        </header>

        {isLoading ? (
          <LoadingState label="Đang tải danh sách tin tức" rows={6} />
        ) : error && articles.length === 0 ? (
          <ErrorState title={error} onRetry={() => void loadArticles(0)} />
        ) : (
          <>
            <div className="news-archive__list">
              {articles.map((article) => (
                <button
                  type="button"
                  className="news-archive__item"
                  key={article.id}
                  onClick={() => navigate(`/news-detail?id=${encodeURIComponent(article.id)}`)}
                  aria-label={`Mở bài viết: ${article.title}`}
                >
                  <img src={article.thumb} alt="" loading="lazy" decoding="async" />
                  <span className="news-archive__item-copy">
                    <strong>{article.title}</strong>
                    <span>{formatArticleDate(article.created_date)}</span>
                  </span>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
              ))}
            </div>

            {error && <p className="news-archive__load-error">{error}</p>}

            {hasMore ? (
              <button
                type="button"
                className="news-archive__load-more"
                onClick={() => void loadArticles(articles.length)}
                disabled={isLoadingMore}
              >
                {isLoadingMore ? 'Đang tải...' : 'Xem thêm bài cũ'}
              </button>
            ) : (
              <p className="news-archive__complete">
                Đã hiển thị toàn bộ {total.toLocaleString('vi-VN')} bài viết.
              </p>
            )}
          </>
        )}
      </AppShell>
    </Page>
  );
};

export default NewsIndexPage;
