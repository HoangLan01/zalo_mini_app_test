import React from 'react';
import { Page, useLocation } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import { AppCard, AppShell, ErrorState, SectionHeader } from '@/components/ui';
import { useHeritageStore } from '@/store/heritageStore';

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

const HeritageDetailPage: React.FC = () => {
  const { state } = useLocation();
  const getHeritageById = useHeritageStore((store) => store.getHeritageById);
  const heritage = getHeritageById(state?.id as string);

  return (
    <Page className="content-page">
      <AppShell
        header={<PageHeader title="Chi tiết di tích" />}
        contentClassName="content-page__main content-page__main--detail"
        contentLabel="Chi tiết di tích"
      >
        {!heritage ? (
          <ErrorState title="Không tìm thấy thông tin di tích." illustration={<LandmarkIcon />} />
        ) : (
          <article className="content-detail">
            <div className="content-detail__hero">
              <img src={heritage.coverImage} alt={heritage.name} decoding="async" />
            </div>

            <div className="content-detail__surface">
              <h1 className="content-detail__title content-detail__title--heritage">
                {heritage.name}
              </h1>

              <AppCard className="content-detail__metadata" variant="base">
                <div className="content-detail__metadata-row">
                  <span className="content-detail__metadata-icon">
                    <LocationIcon />
                  </span>
                  <span>
                    <strong>Địa chỉ</strong>
                    <span>{heritage.address}</span>
                  </span>
                </div>
              </AppCard>

              <section className="content-detail__section" aria-labelledby="heritage-intro-title">
                <SectionHeader id="heritage-intro-title" title="Giới thiệu" />
                <div
                  className="content-rich-text heritage-description-content"
                  dangerouslySetInnerHTML={{ __html: heritage.description }}
                />
              </section>

              {heritage.gallery && heritage.gallery.length > 0 && (
                <section className="content-gallery" aria-labelledby="heritage-gallery-title">
                  <SectionHeader id="heritage-gallery-title" title="Thư viện ảnh" />
                  <div className="content-gallery__grid">
                    {heritage.gallery.map((img: string, idx: number) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`Ảnh di tích ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                </section>
              )}
            </div>
          </article>
        )}
      </AppShell>
    </Page>
  );
};

export default HeritageDetailPage;
