import React, { useId, useState } from 'react';
import { Article } from '@/services/api';

interface NewsSectionProps {
  articles: Article[];
  isLoading: boolean;
  onOpenArticle: (article: Article) => void;
  onViewAll?: () => void;
}

const articleDateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

const formatDate = (timestamp: number) => {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return 'Chưa cập nhật';

  const milliseconds = timestamp < 1_000_000_000_000 ? timestamp * 1000 : timestamp;
  const date = new Date(milliseconds);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : articleDateFormatter.format(date);
};

const SectionIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v8M8 12h8" />
  </svg>
);

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 3" />
  </svg>
);

export const NewsSection: React.FC<NewsSectionProps> = ({
  articles,
  isLoading,
  onOpenArticle,
  onViewAll,
}) => {
  const titleId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const visibleArticles = articles.slice(0, isExpanded ? 10 : 3);
  const featured = visibleArticles[0];
  const listItems = visibleArticles.slice(1);

  return (
    <section className="news-section" aria-labelledby={titleId}>
      <header className="news-header">
        <div className="news-header-title-wrap">
          <span className="news-header-icon">
            <SectionIcon />
          </span>
          <h2 id={titleId} className="news-header-title">
            Tin tức tổng hợp
          </h2>
        </div>
        <button
          type="button"
          className="news-header-link"
          onClick={onViewAll}
          disabled={!onViewAll}
        >
          Xem tất cả <span aria-hidden="true">›</span>
        </button>
      </header>

      {isLoading ? (
        <div className="news-skeleton-wrap" role="status" aria-label="Đang tải tin tức">
          <span className="app-visually-hidden">Đang tải tin tức</span>
          <span className="app-skeleton news-skeleton news-skeleton-featured" aria-hidden="true" />
          <span className="app-skeleton news-skeleton news-skeleton-row" aria-hidden="true" />
          <span className="app-skeleton news-skeleton news-skeleton-row" aria-hidden="true" />
        </div>
      ) : featured ? (
        <div className="news-body">
          <button
            type="button"
            className="news-featured-card"
            onClick={() => onOpenArticle(featured)}
            aria-label={`Mở bài viết: ${featured.title}`}
          >
            <img
              src={featured.thumb}
              alt={featured.title}
              className="news-featured-image"
              loading="lazy"
              decoding="async"
            />
            <span className="news-featured-overlay">
              <span className="news-badge">Truyền thông sự kiện</span>
              <span className="news-featured-title">{featured.title}</span>
              <span className="news-meta">
                <ClockIcon />
                <span>{formatDate(featured.created_date)}</span>
              </span>
            </span>
          </button>

          {listItems.length > 0 && (
            <div className="news-list">
              {listItems.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className="news-item-card"
                  onClick={() => onOpenArticle(item)}
                  aria-label={`Mở bài viết: ${item.title}`}
                >
                  <img
                    src={item.thumb}
                    alt={item.title}
                    className="news-item-thumb"
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="news-item-content">
                    <span className="news-badge-small">Truyền thông sự kiện</span>
                    <span className="news-item-title">{item.title}</span>
                    <span className="news-meta">
                      <ClockIcon />
                      <span>{formatDate(item.created_date)}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
          )}

          {articles.length > 3 && (
            <button
              type="button"
              className="news-expand-button"
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded((current) => !current)}
            >
              <span>{isExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          )}
        </div>
      ) : (
        <div className="news-empty" role="status">
          <strong>Chưa có tin tức mới</strong>
          <span>Các bài viết từ Zalo OA sẽ được hiển thị tại đây.</span>
        </div>
      )}
    </section>
  );
};
