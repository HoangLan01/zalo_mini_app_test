import React, { useEffect, useMemo, useState } from 'react';
import DOMPurify from 'dompurify';
import { Page } from 'zmp-ui';

import PageHeader from '@/components/PageHeader';
import { AppShell, Badge, ErrorState, LoadingState } from '@/components/ui';
import { ArticleContentBlock, ArticleDetail, fetchArticleDetail } from '@/services/api';

const sanitizeTextBlock = (content: string) =>
  DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h2', 'h3', 'ul', 'ol', 'li', 'a'],
    ALLOWED_ATTR: ['href', 'title'],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i,
  });

const isSafeMediaUrl = (value?: string) => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const ArticleBlock = ({ block, index }: { block: ArticleContentBlock; index: number }) => {
  if (block.type === 'text') {
    return (
      <div
        className="news-article__text content-rich-text"
        dangerouslySetInnerHTML={{ __html: sanitizeTextBlock(block.content) }}
      />
    );
  }

  if (block.type === 'image' && isSafeMediaUrl(block.url)) {
    return (
      <figure className="news-article__figure">
        <img
          src={block.url}
          alt={block.caption || `Ảnh trong bài viết ${index + 1}`}
          loading="lazy"
        />
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
  }

  if (block.type === 'video' && isSafeMediaUrl(block.url)) {
    return (
      <video
        className="news-article__video"
        controls
        playsInline
        preload="metadata"
        poster={isSafeMediaUrl(block.thumb) ? block.thumb : undefined}
      >
        <source src={block.url} />
      </video>
    );
  }

  return null;
};

const NewsDetailPage: React.FC = () => {
  const articleId = useMemo(
    () => new URLSearchParams(window.location.search).get('id')?.trim() || '',
    []
  );
  const [article, setArticle] = useState<ArticleDetail | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(articleId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!articleId) return;

    let active = true;
    setIsLoading(true);
    setError('');

    fetchArticleDetail(articleId)
      .then((data) => {
        if (active) setArticle(data);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error ? requestError.message : 'Không thể tải bài viết.'
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [articleId]);

  let content: React.ReactNode;
  if (isLoading) {
    content = <LoadingState label="Đang tải bài viết" rows={5} />;
  } else if (!articleId || !article || error) {
    content = <ErrorState title={error || 'Không tìm thấy bài viết.'} />;
  } else {
    content = (
      <article className="content-detail news-article">
        {isSafeMediaUrl(article.coverImage) && (
          <div className="content-detail__hero news-article__hero">
            <img src={article.coverImage} alt={article.title} decoding="async" />
          </div>
        )}

        <div className="content-detail__surface news-article__surface">
          <Badge tone="primary">Tin Zalo OA</Badge>
          <h1 className="content-detail__title">{article.title}</h1>

          {(article.author || article.total_view > 0) && (
            <div className="news-article__meta" aria-label="Thông tin bài viết">
              {article.author && <span>Tác giả: {article.author}</span>}
              <span>{article.total_view.toLocaleString('vi-VN')} lượt xem</span>
            </div>
          )}

          {article.description && (
            <p className="news-article__description">{article.description}</p>
          )}

          <div className="news-article__body">
            {article.body.map((block, index) => (
              <ArticleBlock block={block} index={index} key={`${block.type}-${index}`} />
            ))}
          </div>
        </div>
      </article>
    );
  }

  return (
    <Page className="content-page news-detail-page">
      <AppShell
        header={<PageHeader title="Bài viết" subtitle="Zalo OA Phường Tùng Thiện" />}
        contentClassName="content-page__main content-page__main--detail"
        contentLabel="Chi tiết bài viết"
        reserveBottomNav={false}
      >
        {content}
      </AppShell>
    </Page>
  );
};

export default NewsDetailPage;
