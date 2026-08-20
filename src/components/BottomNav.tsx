import React from 'react';
import { BottomNavigation, useLocation, useNavigate } from 'zmp-ui';
import { openChat } from 'zmp-sdk/apis';
import { clearHomeScrollRestoration } from '@/utils/homeScrollRestoration';

const HomeIcon = ({ active }: { active?: boolean }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke={active ? 'var(--bottom-nav-active)' : 'var(--bottom-nav-inactive)'}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const ChatIcon = ({ active }: { active?: boolean }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke={active ? 'var(--bottom-nav-active)' : 'var(--bottom-nav-inactive)'}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const SummaryIcon = ({ active }: { active?: boolean }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke={active ? 'var(--bottom-nav-active)' : 'var(--bottom-nav-inactive)'}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 20V11" />
    <path d="M12 20V4" />
    <path d="M19 20v-6" />
  </svg>
);

const ProfileIcon = ({ active }: { active?: boolean }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke={active ? 'var(--bottom-nav-active)' : 'var(--bottom-nav-inactive)'}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const hiddenRoutes = [
    '/vneid',
    '/ihanoi',
    '/dvc',
    '/quiz-take',
    '/ttdt',
    '/news',
    '/news-detail',
  ];
  if (hiddenRoutes.includes(location.pathname)) return null;

  const activeKey =
    location.pathname === '/summary' || location.pathname === '/ward-introduction'
      ? '/summary'
      : location.pathname === '/profile'
        ? '/profile'
        : '/';

  return (
    <BottomNavigation fixed activeKey={activeKey} className="app-bottom-nav">
      <BottomNavigation.Item
        key="/"
        label="Trang chủ"
        icon={<HomeIcon />}
        activeIcon={<HomeIcon active />}
        onClick={() => {
          clearHomeScrollRestoration();
          navigate('/', { replace: true });
        }}
      />
      <BottomNavigation.Item
        key="/summary"
        label="Tổng hợp"
        icon={<SummaryIcon />}
        activeIcon={<SummaryIcon active />}
        onClick={() => navigate('/summary')}
      />
      <BottomNavigation.Item
        key="chat"
        label="Hỏi đáp"
        icon={<ChatIcon />}
        activeIcon={<ChatIcon active />}
        onClick={async () => {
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
        }}
      />
      <BottomNavigation.Item
        key="/profile"
        label="Cá nhân"
        icon={<ProfileIcon />}
        activeIcon={<ProfileIcon active />}
        onClick={() => navigate('/profile')}
      />
    </BottomNavigation>
  );
};

export default BottomNav;
