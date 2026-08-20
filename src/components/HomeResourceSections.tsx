import React, { useId, useState } from 'react';
import { followOA, showToast } from 'zmp-sdk/apis';

import { openExternalUrl } from '@/utils/zaloHelper';

interface NewspaperLink {
  id: string;
  title: string;
  url: string;
}

interface AgencyLocation {
  id: string;
  title: string;
  address: string;
  icon: 'office' | 'police' | 'medical';
}

interface HomeResourceSectionsProps {
  oaId: string;
  oaLogoSrc: string;
}

const newspaperLinks: NewspaperLink[] = [
  {
    id: 'tung-thien-portal',
    title: 'Trang TTĐT Phường Tùng Thiện',
    url: 'https://tungthien.hanoi.gov.vn/',
  },
  { id: 'hanoimoi', title: 'Báo Hà nội mới', url: 'https://hanoimoi.vn/' },
  {
    id: 'hanoi-media',
    title: 'Báo và Phát thanh, Truyền hình Hà Nội',
    url: 'https://hanoionline.vn/',
  },
  { id: 'anninhthudo', title: 'An ninh Thủ đô', url: 'https://anninhthudo.vn/' },
  { id: 'qdnd', title: 'Quân đội nhân dân', url: 'https://www.qdnd.vn/' },
];

const agencyLocations: AgencyLocation[] = [
  {
    id: 'ubnd',
    title: 'UBND Phường Tùng Thiện',
    address: 'Số 66 đường Thanh Mỹ, TDP Thủ Trung, phường Tùng Thiện, TP Hà Nội',
    icon: 'office',
  },
  {
    id: 'police',
    title: 'Công an Phường Tùng Thiện',
    address: 'Số 02 đường Đá Bạc, phường Tùng Thiện, TP Hà Nội',
    icon: 'police',
  },
  {
    id: 'medical',
    title: 'Trạm Y tế Phường Tùng Thiện',
    address: 'Số 97 đường Thanh Mỹ, TDP Thủ Trung, phường Tùng Thiện, TP Hà Nội',
    icon: 'medical',
  },
];

const makeGoogleMapsUrl = (location: AgencyLocation) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${location.title}, ${location.address}`
  )}`;

const NewspaperIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 4h14v16H5z" />
    <path d="M8 8h8M8 12h8M8 16h5" />
  </svg>
);

const SectionIcon = ({ type }: { type: 'newspaper' | 'address' }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {type === 'newspaper' ? (
      <>
        <path d="M6 5h12v14H6z" />
        <path d="M9 9h6M9 13h6M9 17h4" />
      </>
    ) : (
      <>
        <path d="m4 10 8-6 8 6" />
        <path d="M6 9v10h12V9M10 19v-6h4v6" />
      </>
    )}
  </svg>
);

const AgencyIcon = ({ type }: { type: AgencyLocation['icon'] }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {type === 'office' && (
      <>
        <path d="m4 9 8-5 8 5" />
        <path d="M5 9h14M7 9v9M12 9v9M17 9v9M4 18h16" />
      </>
    )}
    {type === 'police' && (
      <>
        <path d="M12 3 5 6v5c0 4.2 2.8 7 7 9 4.2-2 7-4.8 7-9V6l-7-3Z" />
        <path d="m9.5 11.5 1.7 1.7 3.5-3.8" />
      </>
    )}
    {type === 'medical' && (
      <>
        <rect x="5" y="6" width="14" height="14" rx="3" />
        <path d="M9 6V4h6v2M12 10v6M9 13h6" />
      </>
    )}
  </svg>
);

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const HomeResourceSections: React.FC<HomeResourceSectionsProps> = ({ oaId, oaLogoSrc }) => {
  const newspaperTitleId = useId();
  const agencyTitleId = useId();
  const oaTitleId = useId();
  const [followState, setFollowState] = useState<'idle' | 'pending' | 'followed'>('idle');
  const [followMessage, setFollowMessage] = useState('');

  const handleFollowOA = async () => {
    if (!oaId || followState !== 'idle') return;

    setFollowState('pending');
    setFollowMessage('');

    try {
      await followOA({ id: oaId, showDialogConfirm: true });
      setFollowState('followed');
      setFollowMessage('Đã quan tâm OA thành công.');
    } catch {
      setFollowState('idle');
      setFollowMessage('Không thể quan tâm OA lúc này. Vui lòng thử lại.');
      try {
        await showToast({ message: 'Không thể quan tâm OA. Vui lòng thử lại.' });
      } catch {
        // The inline status remains available when toast is unsupported.
      }
    }
  };

  return (
    <div className="home-resource-stack">
      <section className="home-resource-section" aria-labelledby={newspaperTitleId}>
        <header className="home-resource-header">
          <span className="home-resource-header__icon" aria-hidden="true">
            <SectionIcon type="newspaper" />
          </span>
          <h2 id={newspaperTitleId}>Báo điện tử</h2>
        </header>
        <div className="home-resource-list">
          {newspaperLinks.map((item) => (
            <button
              type="button"
              className="home-resource-row home-resource-row--newspaper"
              key={item.id}
              onClick={() => void openExternalUrl(item.url)}
              aria-label={`Mở ${item.title} trong WebView`}
            >
              <span className="home-resource-logo-placeholder" aria-hidden="true">
                <NewspaperIcon />
              </span>
              <span className="home-resource-row__body">
                <strong>{item.title}</strong>
              </span>
              <span className="home-resource-row__chevron" aria-hidden="true">
                <ChevronIcon />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-resource-section" aria-labelledby={agencyTitleId}>
        <header className="home-resource-header">
          <span className="home-resource-header__icon" aria-hidden="true">
            <SectionIcon type="address" />
          </span>
          <h2 id={agencyTitleId}>Địa chỉ các cơ quan</h2>
        </header>
        <div className="home-resource-list">
          {agencyLocations.map((location) => (
            <button
              type="button"
              className="home-resource-row home-resource-row--agency"
              key={location.id}
              onClick={() => void openExternalUrl(makeGoogleMapsUrl(location))}
              aria-label={`Mở bản đồ ${location.title}: ${location.address}`}
            >
              <span className="home-agency-icon" aria-hidden="true">
                <AgencyIcon type={location.icon} />
              </span>
              <span className="home-resource-row__body">
                <strong>{location.title}</strong>
                <span>{location.address}</span>
              </span>
              <span className="home-resource-row__chevron" aria-hidden="true">
                <ChevronIcon />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="home-oa-section" aria-labelledby={oaTitleId}>
        <h2 id={oaTitleId}>Nhấn Quan tâm OA để nhận thông báo mới nhất từ phường</h2>
        <div className="home-oa-profile">
          <img src={oaLogoSrc} alt="Logo Official Account Phường Tùng Thiện" />
          <span className="home-oa-profile__copy">
            <strong>Chính quyền điện tử Phường Tùng Thiện</strong>
            <span>Official Account</span>
          </span>
          <button
            type="button"
            className="home-oa-follow"
            onClick={() => void handleFollowOA()}
            disabled={!oaId || followState !== 'idle'}
            aria-busy={followState === 'pending'}
          >
            {followState === 'pending'
              ? 'Đang xử lý...'
              : followState === 'followed'
                ? 'Đã quan tâm'
                : 'Quan tâm'}
          </button>
        </div>
        <span className="home-oa-status" role="status" aria-live="polite">
          {followMessage || (!oaId ? 'Chưa cấu hình Official Account.' : '')}
        </span>
      </section>
    </div>
  );
};
