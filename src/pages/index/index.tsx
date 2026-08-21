import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Page, Text, useNavigate } from 'zmp-ui';
import { openChat } from 'zmp-sdk/apis';

import wardLogo from '../../../images/anh_logo.jpg';
import homeBanner from '../../../images/new_images/thumbnail1.png';
import { HomeResourceSections } from '@/components/HomeResourceSections';
import { NewsSection } from '@/components/NewsSection';
import { AccordionGroup, AppCard, ListRow } from '@/components/ui';
import { useNewsStore } from '@/store/newsStore';
import { useUserStore } from '@/store/userStore';
import {
  consumeHomeScrollRestoration,
  restoreHomeScrollPosition,
  saveHomeScrollPosition,
} from '@/utils/homeScrollRestoration';
import { openExternalUrl } from '@/utils/zaloHelper';

type IconName =
  | 'home'
  | 'badge'
  | 'megaphone'
  | 'calendar'
  | 'chat'
  | 'file'
  | 'heart'
  | 'medical'
  | 'education'
  | 'globe'
  | 'spark'
  | 'landmark'
  | 'bulb'
  | 'map'
  | 'arrow'
  | 'lock';

const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  const icons: Record<IconName, React.ReactNode> = {
    home: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 10v10h14V10" />
        <path d="M9 20v-6h6v6" />
      </>
    ),
    badge: (
      <>
        <path d="M12 3 4.5 6v5.5c0 4.4 3 7.2 7.5 9.5 4.5-2.3 7.5-5.1 7.5-9.5V6L12 3Z" />
        <path d="m9.5 12 1.7 1.7 3.8-4" />
      </>
    ),
    megaphone: (
      <>
        <path d="M3 11v2a2 2 0 0 0 2 2h2l9 4V5L7 9H5a2 2 0 0 0-2 2Z" />
        <path d="M19 8a4 4 0 0 1 0 8" />
        <path d="M7 15v4" />
      </>
    ),
    calendar: (
      <>
        <path d="M7 3v4" />
        <path d="M17 3v4" />
        <rect x="4" y="5" width="16" height="16" rx="3" />
        <path d="M4 10h16" />
        <path d="M8 14h3" />
        <path d="M13 14h3" />
      </>
    ),
    chat: (
      <>
        <path d="M21 14a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
        <path d="M8 9h8" />
        <path d="M8 13h5" />
      </>
    ),
    file: (
      <>
        <path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </>
    ),
    heart: (
      <>
        <path d="M20 11.5V20H4v-8.5" />
        <path d="m4 12 8-8 8 8" />
        <path d="M9 14h6" />
        <path d="M12 11v6" />
      </>
    ),
    medical: (
      <>
        <rect x="4" y="7" width="16" height="13" rx="3" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        <path d="M12 11v5" />
        <path d="M9.5 13.5h5" />
      </>
    ),
    education: (
      <>
        <path d="m3 8 9-4 9 4-9 4-9-4Z" />
        <path d="M7 10.5v4.2c1.6 1.2 3.2 1.8 5 1.8s3.4-.6 5-1.8v-4.2" />
        <path d="M21 8v6" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.2 2.5 3.3 5.5 3.3 9S14.2 18.5 12 21" />
        <path d="M12 3c-2.2 2.5-3.3 5.5-3.3 9S9.8 18.5 12 21" />
      </>
    ),
    spark: (
      <>
        <path d="M12 2v5" />
        <path d="M12 17v5" />
        <path d="m4.9 4.9 3.5 3.5" />
        <path d="m15.6 15.6 3.5 3.5" />
        <path d="M2 12h5" />
        <path d="M17 12h5" />
        <path d="m4.9 19.1 3.5-3.5" />
        <path d="m15.6 8.4 3.5-3.5" />
      </>
    ),
    landmark: (
      <>
        <path d="m4 10 8-5 8 5" />
        <path d="M5 10h14" />
        <path d="M7 10v8" />
        <path d="M12 10v8" />
        <path d="M17 10v8" />
        <path d="M4 18h16" />
      </>
    ),
    bulb: (
      <>
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M8.2 14.8a6 6 0 1 1 7.6 0c-.8.6-.8 1.2-.8 2.2H9c0-1 0-1.6-.8-2.2Z" />
      </>
    ),
    map: (
      <>
        <path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3-6-3Z" />
        <path d="M9 3v15" />
        <path d="M15 6v15" />
      </>
    ),
    arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  };

  return <svg {...common}>{icons[name]}</svg>;
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Chào buổi sáng,';
  if (hour < 18) return 'Chào buổi chiều,';
  return 'Chào buổi tối,';
};

const getGreetingName = (name?: string) => name || 'Công dân Tùng Thiện';

export interface SubService {
  id: string;
  title: string;
  description?: string;
  iconName: IconName;
  path?: string;
  externalUrl?: string;
  actionType?: 'FEEDBACK_MODAL' | 'ZALO_OA_CHAT';
}

export interface ServiceCategory {
  id: string;
  title: string;
  iconName: IconName;
  tone: 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'pink' | 'orange';
  services: SubService[];
}

const serviceCategories: ServiceCategory[] = [
  {
    id: 'quick-actions',
    title: 'Thao tác nhanh',
    iconName: 'spark',
    tone: 'blue',
    services: [
      {
        id: 'feedback',
        title: 'Phản ánh kiến nghị',
        iconName: 'megaphone',
        actionType: 'FEEDBACK_MODAL',
      },
      {
        id: 'booking',
        title: 'Đặt lịch làm việc',
        iconName: 'calendar',
        path: '/booking',
      },
      {
        id: 'oa-chat',
        title: 'Nhắn OA trực tuyến',
        iconName: 'chat',
        actionType: 'ZALO_OA_CHAT',
      },
    ],
  },
  {
    id: 'dvc',
    title: 'Dịch vụ công',
    iconName: 'landmark',
    tone: 'red',
    services: [
      {
        id: 'national-public-service',
        title: 'Cổng DVC Quốc gia',
        iconName: 'globe',
        externalUrl: 'https://dichvucong.gov.vn',
      },
      {
        id: 'government-documents',
        title: 'Văn bản Chính phủ',
        iconName: 'file',
        externalUrl: 'https://vanban.chinhphu.vn/',
      },
      {
        id: 'steering-documents',
        title: 'Văn bản chỉ đạo điều hành',
        iconName: 'file',
        externalUrl: 'https://tungthien.hanoi.gov.vn/van-ban-chi-dao-dieu-hanh',
      },
    ],
  },
  {
    id: 'citizen-services',
    title: 'Tiện ích công dân',
    iconName: 'badge',
    tone: 'green',
    services: [
      {
        id: 'administrative-procedures',
        title: 'Thủ tục hành chính',
        iconName: 'file',
        path: '/dvc',
      },
      {
        id: 'public-service-lookup',
        title: 'Tra cứu hồ sơ DVC',
        iconName: 'file',
        path: '/dvc',
      },
      {
        id: 'electronic-certification',
        title: 'Chứng thực điện tử',
        iconName: 'badge',
        path: '/dvc',
      },
      {
        id: 'traffic-fine-lookup',
        title: 'Tra cứu phạt nguội',
        iconName: 'badge',
        externalUrl: 'https://canhsatgiaothong.bocongan.gov.vn/tra-cuu-phat-nguoi',
      },
      {
        id: 'bus-map',
        title: 'Bản đồ Bus',
        iconName: 'map',
        externalUrl: 'https://map.busmap.vn/hn',
      },
      {
        id: 'flood-map',
        title: 'Điểm ngập úng',
        iconName: 'map',
        externalUrl: 'https://thoatnuochanoi.vn/ungngap',
      },
      {
        id: 'digital-literacy',
        title: 'Bình dân học vụ số',
        iconName: 'education',
        externalUrl: 'https://www.binhdanhocvuso.gov.vn/',
      },
    ],
  },
  {
    id: 'media-knowledge',
    title: 'Truyền thông - Tri thức',
    iconName: 'globe',
    tone: 'yellow',
    services: [
      {
        id: 'information-portal',
        title: 'Trang thông tin điện tử',
        iconName: 'globe',
        path: '/ttdt',
      },
      {
        id: 'digital-transformation-quiz',
        title: 'Kiến thức CĐS (Thi trắc nghiệm)',
        iconName: 'bulb',
        path: '/quiz',
      },
      {
        id: 'events-notices',
        title: 'Sự kiện & Thông báo',
        iconName: 'spark',
        path: '/events',
      },
    ],
  },
  {
    id: 'social-security',
    title: 'An sinh - Xã hội',
    iconName: 'heart',
    tone: 'pink',
    services: [
      {
        id: 'disease-lookup',
        title: 'Tra cứu bệnh',
        iconName: 'medical',
        externalUrl: 'https://suckhoedoisong.vn/tra-cuu-benh.htm',
      },
      {
        id: 'social-insurance-lookup',
        title: 'Tra cứu BHXH',
        iconName: 'badge',
        externalUrl: 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-ho-gia-dinh.aspx',
      },
    ],
  },
  {
    id: 'culture-tourism',
    title: 'Văn hóa - Du lịch',
    iconName: 'landmark',
    tone: 'orange',
    services: [
      {
        id: 'historical-heritage',
        title: 'Di tích lịch sử & Di sản',
        iconName: 'landmark',
        path: '/heritage',
      },
      {
        id: 'traditional-festivals',
        title: 'Lễ hội truyền thống',
        iconName: 'spark',
        path: '/events',
      },
      {
        id: 'community-tourism',
        title: 'Du lịch cộng đồng',
        iconName: 'map',
        path: '/heritage',
      },
    ],
  },
];

const routesWithTitleState = new Set([
  '/dvc',
  '/events',
  '/health',
  '/heritage',
  '/quiz',
  '/social-security',
  '/ttdt',
]);

const IndexPage: React.FC = () => {
  const navigate = useNavigate();
  const { userInfo } = useUserStore();
  const { articles, isLoading, fetchArticles } = useNewsStore();
  const [showFeedbackTypeModal, setShowFeedbackTypeModal] = useState(false);
  const [expandedIds, setExpandedIds] = useState<string[]>(['quick-actions']);
  const citizenName = getGreetingName(userInfo?.name);
  const shouldAnimateName = citizenName.length > 18;

  useLayoutEffect(() => {
    const scrollTop = consumeHomeScrollRestoration();
    if (scrollTop !== null) {
      restoreHomeScrollPosition(scrollTop);
    }
  }, []);

  useEffect(() => {
    void fetchArticles();
  }, [fetchArticles]);

  const navigateFromHome = (path: string, state?: Record<string, unknown>) => {
    saveHomeScrollPosition();
    navigate(path, state ? { state } : undefined);
  };

  const openFeedbackList = (type: 'FIELD' | 'SERVICE_ATTITUDE') => {
    setShowFeedbackTypeModal(false);
    navigateFromHome('/feedback', { type });
  };

  const handleOpenChat = async () => {
    try {
      await openChat({
        type: 'oa',
        id: import.meta.env.VITE_ZALO_OA_ID,
        message: 'Xin chào, tôi cần hỗ trợ',
      });
    } catch (error) {
      const oaId = import.meta.env.VITE_ZALO_OA_ID;
      window.open(`https://zalo.me/${oaId}`, '_blank');
    }
  };

  const handleToggleAccordion = (categoryId: string) => {
    setExpandedIds((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId]
    );
  };

  const handleServiceClick = (service: SubService) => {
    if (service.actionType === 'FEEDBACK_MODAL') {
      setShowFeedbackTypeModal(true);
      return;
    }

    if (service.actionType === 'ZALO_OA_CHAT') {
      void handleOpenChat();
      return;
    }

    if (service.externalUrl) {
      openExternalUrl(service.externalUrl);
      return;
    }

    if (service.path) {
      navigateFromHome(
        service.path,
        routesWithTitleState.has(service.path) ? { title: service.title } : undefined
      );
    }
  };

  return (
    <Page className="home-page">
      <header className="home-topbar">
        <div className="home-brand">
          <span className="home-brand-logo">
            <img src={wardLogo} alt="Logo Phường Tùng Thiện" />
          </span>
          <span className="home-brand-copy">
            <Text className="home-brand-title">Phường Tùng Thiện</Text>
            <Text className="home-brand-subtitle">Zalo Mini App</Text>
          </span>
        </div>
      </header>

      <section className="home-hero" aria-labelledby="home-title">
        <h1 id="home-title" className="home-hero-accessible-title">
          Phường Tùng Thiện
        </h1>
        <img
          className="home-hero-image"
          src={homeBanner}
          width={2048}
          height={768}
          loading="eager"
          decoding="async"
          alt="Banner giới thiệu Phường Tùng Thiện, Hà Nội - Đổi mới, đoàn kết, phát triển, bền vững"
        />
      </section>

      <main className="home-content">
        <AppCard className="citizen-card" variant="elevated" aria-label="Định danh công dân">
          <div className="citizen-profile">
            <div className="citizen-identity">
              <img
                className="citizen-avatar"
                src={
                  userInfo?.avatar ||
                  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop'
                }
                alt="Ảnh đại diện"
              />
              <div className="citizen-badge">
                <Icon name="badge" size={14} />
                <span>Công dân số</span>
              </div>
            </div>
            <div className="citizen-copy">
              <Text className="citizen-greeting">{getGreeting()}</Text>
              <div
                className={`citizen-name${shouldAnimateName ? ' is-marquee' : ''}`}
                aria-label={citizenName}
              >
                <span className="citizen-name-track">
                  <span>{citizenName}</span>
                  {shouldAnimateName && <span aria-hidden="true">{citizenName}</span>}
                </span>
              </div>
            </div>
          </div>
        </AppCard>

        <section className="home-accordion-section" aria-label="Danh mục dịch vụ">
          <AccordionGroup
            label="Danh sách dịch vụ công ích"
            expandedIds={expandedIds}
            onToggle={handleToggleAccordion}
            items={serviceCategories.map((category) => ({
              id: category.id,
              title: category.title,
              icon: (
                <span className={`category-icon-badge category-badge-${category.tone}`}>
                  <Icon name={category.iconName} size={18} />
                </span>
              ),
              content: (
                <div className="accordion-service-list">
                  {category.services.map((service) => (
                    <ListRow
                      key={service.id}
                      title={service.title}
                      description={service.description}
                      leading={
                        <span className="service-row-icon">
                          <Icon name={service.iconName} size={18} />
                        </span>
                      }
                      trailing={
                        <svg
                          className="service-row-arrow"
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      }
                      onClick={() => handleServiceClick(service)}
                    />
                  ))}
                </div>
              ),
            }))}
          />
        </section>

        <NewsSection
          articles={articles}
          isLoading={isLoading}
          onOpenArticle={(article) =>
            navigateFromHome(`/news-detail?id=${encodeURIComponent(article.id)}`)
          }
          onViewAll={() => navigateFromHome('/news')}
        />

        <HomeResourceSections oaId={import.meta.env.VITE_ZALO_OA_ID} oaLogoSrc={wardLogo} />

        <footer className="security-footer">
          <Icon name="lock" size={17} />
          <Text>Dữ liệu được bảo vệ an toàn</Text>
          <Text>NỀN TẢNG PHỤC VỤ CÔNG DÂN SỐ</Text>
        </footer>
      </main>

      {showFeedbackTypeModal && (
        <div
          className="feedback-choice-overlay"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setShowFeedbackTypeModal(false);
          }}
        >
          <section
            className="feedback-choice-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-choice-title"
          >
            <header className="feedback-choice-header">
              <Text id="feedback-choice-title" className="feedback-choice-title">
                Chọn loại phản ánh
              </Text>
              <button
                type="button"
                className="feedback-choice-close"
                aria-label="Đóng"
                onClick={() => setShowFeedbackTypeModal(false)}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </header>

            <div className="feedback-choice-body">
              <button
                type="button"
                className="feedback-choice-card"
                onClick={() => openFeedbackList('SERVICE_ATTITUDE')}
              >
                <span className="feedback-choice-icon feedback-choice-icon-blue" aria-hidden="true">
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M16 11a4 4 0 1 0-8 0" />
                    <path d="M4.5 20a6.5 6.5 0 0 1 11 0" />
                    <path d="m17 15 1.7 1.7L22 13.4" />
                  </svg>
                </span>
                <span className="feedback-choice-copy">
                  <strong>Phản ánh thái độ phục vụ</strong>
                  <span>Góp ý về tinh thần, thái độ làm việc của cán bộ.</span>
                </span>
              </button>

              <button
                type="button"
                className="feedback-choice-card"
                onClick={() => openFeedbackList('FIELD')}
              >
                <span
                  className="feedback-choice-icon feedback-choice-icon-orange"
                  aria-hidden="true"
                >
                  <svg
                    width="29"
                    height="29"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6.5 7.5 8 5h4l1.5 2.5H18a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9.5a2 2 0 0 1 2-2h.5Z" />
                    <circle cx="12" cy="13" r="3" />
                    <path d="M18.5 5.5v3" />
                    <path d="M17 7h3" />
                  </svg>
                </span>
                <span className="feedback-choice-copy">
                  <strong>Phản ánh hiện trường</strong>
                  <span>Báo cáo sự cố hạ tầng, vệ sinh môi trường, trật tự đô thị.</span>
                </span>
              </button>

              <Text className="feedback-choice-note">
                Vui lòng chọn loại phản ánh phù hợp để được hỗ trợ nhanh nhất.
              </Text>
            </div>
          </section>
        </div>
      )}
    </Page>
  );
};

export default IndexPage;
