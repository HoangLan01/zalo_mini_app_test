import React, { useState } from 'react';
import { Page, useNavigate } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import { AppShell, Badge, EmptyState } from '@/components/ui';
import { useHeritageStore } from '@/store/heritageStore';

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);

const ClearIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="m9 9 6 6M15 9l-6 6" />
  </svg>
);

const LandmarkIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m3 9 9-5 9 5M5 10h14M6 10v7M10 10v7M14 10v7M18 10v7M4 20h16M3 17h18" />
  </svg>
);

const LocationIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

const HeritageIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const heritages = useHeritageStore((state) => state.heritages);
  const [search, setSearch] = useState('');

  const filteredList = heritages.filter((h) => h.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <Page className="content-page">
      <AppShell
        header={<PageHeader title="Di tích lịch sử" />}
        contentClassName="content-page__main"
        contentLabel="Danh sách di tích lịch sử"
      >
        <section className="content-filter-panel" aria-label="Tìm kiếm di tích">
          <div className="content-search">
            <label className="app-visually-hidden" htmlFor="heritage-search">
              Tìm kiếm di tích
            </label>
            <span className="content-search__icon">
              <SearchIcon />
            </span>
            <input
              id="heritage-search"
              type="search"
              placeholder="Tìm kiếm di tích..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="content-search__clear"
                onClick={() => setSearch('')}
                aria-label="Xóa nội dung tìm kiếm"
              >
                <ClearIcon />
              </button>
            )}
          </div>
        </section>

        <div className="content-page__body">
          {filteredList.length > 0 ? (
            <section className="content-card-list" aria-label="Các di tích">
              {filteredList.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('/heritage-detail', { state: { id: item.id } })}
                  className="app-card app-card--media content-media-card"
                >
                  <span className="content-media-card__visual">
                    <img src={item.coverImage} alt={item.name} loading="lazy" decoding="async" />
                    <Badge className="content-media-card__badge" tone="primary">
                      <span className="content-badge__icon">
                        <LandmarkIcon />
                      </span>
                      Di tích
                    </Badge>
                  </span>

                  <span className="content-media-card__body">
                    <span className="content-media-card__title">{item.name}</span>
                    <span className="content-metadata">
                      <span className="content-metadata__icon">
                        <LocationIcon />
                      </span>
                      <span className="content-metadata__text">{item.address}</span>
                    </span>
                    <span className="content-media-card__description content-clamp-2">
                      {item.shortDesc}
                    </span>
                  </span>
                </button>
              ))}
            </section>
          ) : (
            <EmptyState
              title="Không tìm thấy di tích phù hợp"
              description="Hãy thử một từ khóa khác hoặc xóa nội dung tìm kiếm."
              illustration={<SearchIcon />}
            />
          )}
        </div>
      </AppShell>
    </Page>
  );
};

export default HeritageIndexPage;
