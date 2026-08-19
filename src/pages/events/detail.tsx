import React, { useEffect, useMemo } from 'react';
import DOMPurify from 'dompurify';
import { Page, useLocation } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import { AppCard, AppShell, Badge, ErrorState, LoadingState, SectionHeader } from '@/components/ui';
import { eventCategoryLabel, useEventStore } from '@/store/eventStore';

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));

type MetadataIconName = 'calendar' | 'location' | 'organizer' | 'contact';

const MetadataIcon = ({ name }: { name: MetadataIconName }) => {
  if (name === 'calendar') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" />
      </svg>
    );
  }
  if (name === 'location') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    );
  }
  if (name === 'organizer') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="9" cy="8" r="3" />
        <path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 7h5M18.5 4.5v5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 4h3l1.5 4-2 1.5a15 15 0 0 0 5 5l1.5-2 4 1.5v3c0 1.1-.9 2-2 2A15 15 0 0 1 5 6c0-1.1.9-2 2-2Z" />
    </svg>
  );
};

const EventsDetailPage: React.FC = () => {
  const { state } = useLocation();
  const queryEventId =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('id') || undefined
      : undefined;
  const eventId = (state?.id as string | undefined) || queryEventId;
  const { currentEvent, isLoading, error, fetchEvent } = useEventStore();

  useEffect(() => {
    if (eventId) fetchEvent(eventId).catch(() => undefined);
  }, [eventId, fetchEvent]);

  const event = currentEvent?.id === eventId ? currentEvent : null;
  const gallery = useMemo(
    () => (event ? (event.imageUrls || []).filter((url) => url !== event.thumbnailUrl) : []),
    [event]
  );
  const sanitizedDescription = useMemo(
    () =>
      DOMPurify.sanitize(event?.description ?? '', {
        ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'u', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'img'],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'src', 'alt', 'title'],
        ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.-:]|$))/i,
      }),
    [event?.description]
  );

  let content: React.ReactNode;

  if (isLoading) {
    content = <LoadingState label="Đang tải sự kiện" rows={4} />;
  } else if (!eventId || !event || error) {
    content = <ErrorState title={error || 'Không tìm thấy sự kiện.'} />;
  } else {
    content = (
      <article className="content-detail">
        <div className="content-detail__hero">
          <img src={event.thumbnailUrl} alt={event.title} decoding="async" />
        </div>

        <div className="content-detail__surface">
          <Badge tone="primary">{eventCategoryLabel(event.category)}</Badge>
          <h1 className="content-detail__title">{event.title}</h1>

          <AppCard className="content-detail__metadata" variant="base">
            <div className="content-detail__metadata-row">
              <span className="content-detail__metadata-icon">
                <MetadataIcon name="calendar" />
              </span>
              <span>
                <strong>Thời gian</strong>
                <span>
                  {formatDateTime(event.startAt)} - {formatDateTime(event.endAt)}
                </span>
              </span>
            </div>
            <div className="content-detail__metadata-row">
              <span className="content-detail__metadata-icon">
                <MetadataIcon name="location" />
              </span>
              <span>
                <strong>Địa điểm</strong>
                <span>{event.location}</span>
              </span>
            </div>
            <div className="content-detail__metadata-row">
              <span className="content-detail__metadata-icon">
                <MetadataIcon name="organizer" />
              </span>
              <span>
                <strong>Đơn vị tổ chức</strong>
                <span>{event.organizer}</span>
              </span>
            </div>
            {event.contactInfo && (
              <div className="content-detail__metadata-row">
                <span className="content-detail__metadata-icon">
                  <MetadataIcon name="contact" />
                </span>
                <span>
                  <strong>Liên hệ</strong>
                  <span>{event.contactInfo}</span>
                </span>
              </div>
            )}
          </AppCard>

          <div
            className="event-description-content content-rich-text"
            dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
          />

          {gallery.length > 0 && (
            <section className="content-gallery" aria-labelledby="event-gallery-title">
              <SectionHeader id="event-gallery-title" title="Thư viện ảnh" />
              <div className="content-gallery__grid">
                {gallery.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Ảnh sự kiện ${idx + 1}`}
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  return (
    <Page className="content-page">
      <AppShell
        header={<PageHeader title="Chi tiết sự kiện" />}
        contentClassName="content-page__main content-page__main--detail"
        contentLabel="Chi tiết sự kiện"
      >
        {content}
      </AppShell>
    </Page>
  );
};

export default EventsDetailPage;
