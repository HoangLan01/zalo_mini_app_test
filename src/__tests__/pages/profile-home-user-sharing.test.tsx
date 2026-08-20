import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import IndexPage from '@/pages/index';
import ProfilePage from '@/pages/profile';
import { useUserStore } from '@/store/userStore';

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  getSetting: vi.fn(),
  getUserInfo: vi.fn(),
  navigate: vi.fn(),
  openChat: vi.fn(),
}));

vi.mock('zmp-ui', () => ({
  Box: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Page: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Text: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props}>{children}</p>
  ),
  useNavigate: () => mocks.navigate,
}));

vi.mock('zmp-sdk/apis', () => ({
  authorize: mocks.authorize,
  getAccessToken: vi.fn(),
  getPhoneNumber: vi.fn(),
  getSetting: mocks.getSetting,
  getUserInfo: mocks.getUserInfo,
  openChat: mocks.openChat,
  openWebview: vi.fn(),
}));

vi.mock('@/store/newsStore', () => ({
  useNewsStore: () => ({
    articles: [],
    isLoading: false,
    fetchArticles: vi.fn(),
  }),
}));

describe('Profile permission shares Zalo information with Home', () => {
  beforeEach(() => {
    useUserStore.setState({ userInfo: null, isLoading: false });
    mocks.getSetting.mockResolvedValue({ authSetting: { 'scope.userInfo': false } });
    mocks.authorize.mockResolvedValue({ 'scope.userInfo': true });
    mocks.getUserInfo.mockResolvedValue({
      userInfo: {
        id: 'zalo-user-456',
        name: 'Trần Minh Anh',
        avatar: 'https://example.com/minh-anh.jpg',
      },
    });
  });

  it('shows the granted Zalo name and avatar in both Profile and Home', async () => {
    const profile = render(<ProfilePage />);

    fireEvent.click(
      await screen.findByRole('button', { name: 'Cho phép truy cập thông tin cá nhân' })
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Trần Minh Anh' })).toBeTruthy();
      expect(screen.getByRole('img', { name: 'Ảnh đại diện Zalo' })).toBeTruthy();
    });

    profile.unmount();
    render(<IndexPage />);

    expect(screen.getByLabelText('Trần Minh Anh')).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Ảnh đại diện' }).getAttribute('src')).toBe(
      'https://example.com/minh-anh.jpg'
    );
  });
});
