import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BottomNav from '@/components/BottomNav';
import ProfilePage from '@/pages/profile';
import SummaryPage from '@/pages/summary';
import WardIntroductionPage from '@/pages/ward-introduction';

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  fetchUser: vi.fn(),
  getSetting: vi.fn(),
  location: { pathname: '/' },
  navigate: vi.fn(),
  openChat: vi.fn(),
  userState: {
    userInfo: null as null | { id: string; name: string; avatar: string },
    isLoading: false,
  },
}));

vi.mock('zmp-ui', () => {
  const BottomNavigation = ({
    activeKey,
    children,
    ...props
  }: React.HTMLAttributes<HTMLElement> & { activeKey: string }) => (
    <nav {...props} data-active-key={activeKey}>
      {children}
    </nav>
  );

  BottomNavigation.Item = ({
    activeIcon: _activeIcon,
    icon: _icon,
    label,
    onClick,
  }: {
    activeIcon: React.ReactNode;
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
  }) => <button onClick={onClick}>{label}</button>;

  return {
    BottomNavigation,
    Box: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
    Text: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
      <p {...props}>{children}</p>
    ),
    useLocation: () => mocks.location,
    useNavigate: () => mocks.navigate,
  };
});

vi.mock('zmp-sdk/apis', () => ({
  authorize: mocks.authorize,
  getSetting: mocks.getSetting,
  openChat: mocks.openChat,
}));

vi.mock('@/store/userStore', () => ({
  useUserStore: () => ({
    fetchUser: mocks.fetchUser,
    isLoading: mocks.userState.isLoading,
    userInfo: mocks.userState.userInfo,
  }),
}));

describe('Phase 07 summary, profile and top-level navigation', () => {
  beforeEach(() => {
    mocks.location.pathname = '/';
    mocks.userState.userInfo = null;
    mocks.userState.isLoading = false;
    mocks.getSetting.mockResolvedValue({ authSetting: { 'scope.userInfo': false } });
    mocks.authorize.mockResolvedValue({ 'scope.userInfo': true });
    mocks.fetchUser.mockResolvedValue(undefined);
    mocks.openChat.mockResolvedValue(undefined);
  });

  it('shows four top-level actions and keeps their navigation contracts', async () => {
    const { container } = render(<BottomNav />);

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Trang chủ',
      'Tổng hợp',
      'Hỏi đáp',
      'Cá nhân',
    ]);
    expect(container.querySelector('nav')?.getAttribute('data-active-key')).toBe('/');

    fireEvent.click(screen.getByRole('button', { name: 'Tổng hợp' }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/summary');

    fireEvent.click(screen.getByRole('button', { name: 'Cá nhân' }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/profile');

    fireEvent.click(screen.getByRole('button', { name: 'Hỏi đáp' }));
    await waitFor(() => {
      expect(mocks.openChat).toHaveBeenCalledWith({
        type: 'oa',
        id: import.meta.env.VITE_ZALO_OA_ID,
        message: 'Xin chào, tôi cần hỗ trợ',
      });
    });
  });

  it('marks summary and profile as active only on their own routes', () => {
    mocks.location.pathname = '/summary';
    const summary = render(<BottomNav />);
    expect(summary.container.querySelector('nav')?.getAttribute('data-active-key')).toBe(
      '/summary'
    );
    summary.unmount();

    mocks.location.pathname = '/ward-introduction';
    const introduction = render(<BottomNav />);
    expect(introduction.container.querySelector('nav')?.getAttribute('data-active-key')).toBe(
      '/summary'
    );
    introduction.unmount();

    mocks.location.pathname = '/profile';
    const profile = render(<BottomNav />);
    expect(profile.container.querySelector('nav')?.getAttribute('data-active-key')).toBe(
      '/profile'
    );
  });

  it('hides the top-level navigation in OA news list and detail screens', () => {
    for (const pathname of ['/news', '/news-detail']) {
      mocks.location.pathname = pathname;
      const { container, unmount } = render(<BottomNav />);
      expect(container.querySelector('nav')).toBeNull();
      unmount();
    }
  });

  it('opens the neighborhood selector and shows each neighborhood official separately', () => {
    render(<SummaryPage />);

    expect(screen.getByRole('heading', { name: 'Tổng quan Phường Tùng Thiện' })).toBeTruthy();
    expect(screen.getByText('10.753')).toBeTruthy();
    expect(screen.getByText('42.139')).toBeTruthy();
    expect(screen.getByText('32,54 km²')).toBeTruthy();
    const introduction = screen.getByRole('button', { name: /Giới thiệu về phường/i });
    expect(introduction.compareDocumentPosition(screen.getByText('Danh sách 12 tổ dân phố'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
    fireEvent.click(introduction);
    expect(mocks.navigate).toHaveBeenLastCalledWith('/ward-introduction');
    fireEvent.click(screen.getByRole('button', { name: /Tổ dân phố.*Danh sách 12 tổ dân phố/i }));

    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Chọn tổ dân phố' })).toBeTruthy();
    expect(screen.getByText('Tổng: 12 tổ dân phố')).toBeTruthy();
    const neighborhoodButtons = screen.getAllByRole('button', { name: /^Chọn TDP / });
    expect(neighborhoodButtons).toHaveLength(12);
    expect(neighborhoodButtons[0].getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('heading', { name: 'TDP Trung Sơn' })).toBeTruthy();
    expect(screen.getByText('1.161')).toBeTruthy();
    expect(screen.getByText('4.594')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Cán bộ phụ trách' })).toBeTruthy();
    expect(screen.getByText('Bà Nguyễn Thị Ngọc Trâm')).toBeTruthy();
    expect(screen.getByText('Ông Chu Văn Hiệp')).toBeTruthy();
    expect(screen.getByText('Bà Nguyễn Thị Kim Dung')).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Trung Hậu' }));
    expect(screen.getByText('Chi tiết TDP Trung Hậu')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'TDP Trung Hậu' })).toBeTruthy();
    expect(screen.getByText('1.058')).toBeTruthy();
    expect(screen.getByText('4.172')).toBeTruthy();
    expect(screen.getByText('Ông Cao Văn Minh')).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryByText('1.161')).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Chọn TDP Trung Hậu' }).getAttribute('aria-pressed')
    ).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Quay lại Tổng hợp' }));
    expect(screen.getByRole('heading', { name: 'Tổng quan Phường Tùng Thiện' })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/Sơn Đồng|18\.867|66\.320|21\.57/);
  });

  it('omits unavailable roles and splits multiple neighborhood police officers', () => {
    render(<SummaryPage />);
    fireEvent.click(screen.getByRole('button', { name: /Tổ dân phố.*Danh sách 12 tổ dân phố/i }));

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Xuân Sơn' }));
    expect(screen.getByText('Ông Đỗ Tiến Dũng')).toBeTruthy();
    expect(screen.getByText('Ông Vũ Thái')).toBeTruthy();
    expect(screen.queryByText('Bí thư Chi bộ tổ dân phố')).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Thắng Lợi' }));
    expect(screen.getByText('Bà Bùi Thị Anh Quỳnh')).toBeTruthy();
    expect(screen.getByText('Ông Nguyễn Duy Thương')).toBeTruthy();
    expect(screen.queryByText('Bí thư Chi bộ tổ dân phố')).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Vị Thủy' }));
    expect(screen.getByText('Ông Nguyễn Đình Biên')).toBeTruthy();
    expect(screen.getByText('Ông Hà Quang Hưng')).toBeTruthy();
    expect(screen.queryByText('Bí thư Chi bộ tổ dân phố')).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Hữu Nghị' }));
    expect(screen.getByText('Ông Lê Anh Huy')).toBeTruthy();
    expect(screen.getByText('Ông Vũ Tuấn Vũ')).toBeTruthy();
    expect(screen.getAllByText('Cảnh sát khu vực')).toHaveLength(2);
    expect(screen.getAllByRole('article')).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Sơn Lộc' }));
    expect(screen.getByText('Bà Đôn Thị Hằng')).toBeTruthy();
    expect(screen.getByText('Ông Kiều Văn Thành')).toBeTruthy();
    expect(screen.getAllByText('Cảnh sát khu vực')).toHaveLength(2);
    expect(screen.getAllByRole('article')).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Thanh Vị' }));
    expect(screen.getByText('Ông Nguyễn Thành Trung')).toBeTruthy();
    expect(screen.getByText('Ông Hoàng Quốc Đạt')).toBeTruthy();
    expect(screen.queryByText('Tổ trưởng tổ dân phố')).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(3);

    fireEvent.click(screen.getByRole('button', { name: 'Chọn TDP Văn Khê' }));
    expect(screen.getByText('Ông Đào Mạnh Quân')).toBeTruthy();
    expect(screen.getByText('Ông Vũ Trung Kiên')).toBeTruthy();
    expect(screen.queryByText('Tổ trưởng tổ dân phố')).toBeNull();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('shows the official overview content on the ward introduction screen', () => {
    render(<WardIntroductionPage />);

    expect(screen.getByRole('heading', { name: 'Phường Tùng Thiện' })).toBeTruthy();
    expect(screen.getByText('32,34 km²')).toBeTruthy();
    expect(screen.getByText('42.052 người')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Sự hình thành và vị trí' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Đặc điểm kinh tế' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Văn hóa và xã hội' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Xem nội dung gốc' }).getAttribute('href')).toContain(
      'tungthien.hanoi.gov.vn'
    );
  });

  it('requests profile permission only after the user activates the CTA', async () => {
    render(<ProfilePage />);

    const allowButton = await screen.findByRole('button', {
      name: 'Cho phép truy cập thông tin cá nhân',
    });
    expect(mocks.authorize).not.toHaveBeenCalled();

    fireEvent.click(allowButton);
    await waitFor(() => {
      expect(mocks.authorize).toHaveBeenCalledWith({ scopes: ['scope.userInfo'] });
      expect(mocks.fetchUser).toHaveBeenCalledTimes(1);
    });
  });

  it('renders only existing Zalo profile fields in the granted state', () => {
    mocks.userState.userInfo = {
      id: 'zalo-user-123',
      name: 'Nguyễn Văn An',
      avatar: 'https://example.com/avatar.jpg',
    };

    render(<ProfilePage />);

    expect(screen.getByRole('heading', { name: 'Nguyễn Văn An' })).toBeTruthy();
    expect(screen.getByText('zalo-user-123')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Ảnh đại diện Zalo' })).toBeTruthy();
    expect(screen.getByText('Chưa có hoạt động được ghi nhận.')).toBeTruthy();
  });
});
