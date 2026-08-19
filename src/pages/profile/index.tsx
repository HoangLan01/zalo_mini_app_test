import React, { useEffect, useState } from 'react';
import { authorize, getSetting } from 'zmp-sdk/apis';
import PageHeader from '@/components/PageHeader';
import { AppButton, AppCard, AppShell } from '@/components/ui';
import { useUserStore } from '@/store/userStore';

type PermissionState = 'checking' | 'needs-permission' | 'requesting' | 'ready' | 'error';

const UserIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);

const ProfilePage: React.FC = () => {
  const { fetchUser, isLoading, userInfo } = useUserStore();
  const [permissionState, setPermissionState] = useState<PermissionState>(
    userInfo ? 'ready' : 'checking'
  );
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (userInfo) {
      setPermissionState('ready');
      return;
    }

    let active = true;

    const checkPermission = async () => {
      try {
        const { authSetting } = await getSetting();
        if (!active) return;

        if (authSetting['scope.userInfo']) {
          await fetchUser();
          if (active) setPermissionState('ready');
        } else {
          setPermissionState('needs-permission');
        }
      } catch {
        if (active) setPermissionState('needs-permission');
      }
    };

    void checkPermission();
    return () => {
      active = false;
    };
  }, [fetchUser, userInfo]);

  const requestPermission = async () => {
    setMessage('');
    setPermissionState('requesting');

    try {
      const result = await authorize({ scopes: ['scope.userInfo'] });
      if (!result['scope.userInfo']) {
        setMessage('Bạn chưa đồng ý chia sẻ thông tin. Bạn có thể thử lại khi sẵn sàng.');
        setPermissionState('needs-permission');
        return;
      }

      await fetchUser();
      setPermissionState('ready');
    } catch {
      setMessage('Không thể cập nhật quyền lúc này. Vui lòng thử lại trong Zalo.');
      setPermissionState('error');
    }
  };

  const showProfile = permissionState === 'ready' && Boolean(userInfo);

  return (
    <AppShell
      className="profile-page"
      header={<PageHeader title="Cá nhân" subtitle="Thông tin tài khoản Zalo" />}
      contentClassName="profile-page__content"
    >
      {showProfile ? (
        <>
          <AppCard className="profile-identity" variant="metric">
            {userInfo?.avatar ? (
              <img src={userInfo.avatar} alt="Ảnh đại diện Zalo" />
            ) : (
              <span className="profile-identity__placeholder">
                <UserIcon />
              </span>
            )}
            <div className="profile-identity__copy">
              <h1>{userInfo?.name || 'Người dùng Zalo'}</h1>
              <p>
                <span>ID Zalo</span>
                <strong>{userInfo?.id}</strong>
              </p>
            </div>
          </AppCard>

          <AppCard className="profile-section">
            <h2>Hoạt động gần đây</h2>
            <p>Chưa có hoạt động được ghi nhận.</p>
          </AppCard>
        </>
      ) : (
        <AppCard className="profile-permission">
          <span className="profile-permission__icon">
            <UserIcon />
          </span>
          <div>
            <h1>Bạn chưa cho phép truy cập thông tin cá nhân</h1>
            <p>
              Cho phép truy cập tên và ảnh đại diện để hiển thị thông tin của bạn tại tab Cá nhân và
              Trang chủ.
            </p>
          </div>
          {message && (
            <p className="profile-permission__message" role="alert">
              {message}
            </p>
          )}
          <AppButton
            fullWidth
            loading={permissionState === 'requesting' || isLoading}
            loadingLabel="Đang xin quyền truy cập"
            onClick={requestPermission}
          >
            Cho phép truy cập thông tin cá nhân
          </AppButton>
        </AppCard>
      )}
    </AppShell>
  );
};

export default ProfilePage;
