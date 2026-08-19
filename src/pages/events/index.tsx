import React, { useEffect, useState } from 'react';
import { Page, useNavigate } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import {
  AppShell,
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
} from '@/components/ui';
import { eventCategoryLabel, PublicEventStatus, useEventStore } from '@/store/eventStore';

const statusTabs: Array<{ value: PublicEventStatus; label: string }> = [
  { value: 'upcoming', label: 'Sắp diễn ra' },
  { value: 'ongoing', label: 'Đang diễn ra' },
  { value: 'past', label: 'Đã kết thúc' },
];

const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));

const CalendarIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z" />
  </svg>
);

const LocationIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

const EventsIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeStatus, setActiveStatus] = useState<PublicEventStatus>('upcoming');
  const { events, isLoading, error, fetchEvents } = useEventStore();

  useEffect(() => {
    fetchEvents(activeStatus);
  }, [activeStatus, fetchEvents]);

  return (
    <Page className="content-page">
      <AppShell
        header={<PageHeader title="Sự kiện" />}
        contentClassName="content-page__main"
        contentLabel="Danh sách sự kiện"
      >
        <section className="content-filter-panel" aria-label="Lọc sự kiện theo trạng thái">
          <SegmentedControl
            label="Trạng thái sự kiện"
            value={activeStatus}
            options={statusTabs}
            onChange={setActiveStatus}
          />
        </section>

        <div className="content-page__body">
          {isLoading && <LoadingState label="Đang tải sự kiện" rows={3} />}

          {!isLoading && error && <ErrorState title={error} />}

          {!isLoading && !error && events.length === 0 && (
            <EmptyState
              title="Chưa có sự kiện phù hợp"
              description="Các sự kiện thuộc trạng thái này sẽ được hiển thị tại đây."
              illustration={<CalendarIcon />}
            />
          )}

          {!isLoading && !error && events.length > 0 && (
            <section className="content-card-list" aria-label="Các sự kiện">
              {events.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    navigate(`/events-detail?id=${encodeURIComponent(item.id)}`, {
                      state: { id: item.id },
                    })
                  }
                  className="app-card app-card--media content-media-card"
                >
                  <span className="content-media-card__visual">
                    <img src={item.thumbnailUrl} alt={item.title} loading="lazy" decoding="async" />
                    <Badge className="content-media-card__badge" tone="primary">
                      {eventCategoryLabel(item.category)}
                    </Badge>
                  </span>
                  <span className="content-media-card__body">
                    <span className="content-media-card__title">{item.title}</span>
                    <span className="content-metadata content-metadata--primary">
                      <span className="content-metadata__icon">
                        <CalendarIcon />
                      </span>
                      <span>{formatDateTime(item.startAt)}</span>
                    </span>
                    <span className="content-metadata">
                      <span className="content-metadata__icon">
                        <LocationIcon />
                      </span>
                      <span className="content-metadata__text content-clamp-2">
                        {item.location}
                      </span>
                    </span>
                  </span>
                </button>
              ))}
            </section>
          )}
        </div>
      </AppShell>
    </Page>
  );
};

export default EventsIndexPage;
