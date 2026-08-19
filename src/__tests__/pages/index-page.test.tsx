import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import IndexPage from '@/pages/index';

const mocks = vi.hoisted(() => ({
  consumeHomeScrollRestoration: vi.fn(),
  navigate: vi.fn(),
  openChat: vi.fn(),
  restoreHomeScrollPosition: vi.fn(),
  saveHomeScrollPosition: vi.fn(),
}));

vi.mock('zmp-ui', () => ({
  Page: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Text: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props}>{children}</p>
  ),
  useNavigate: () => mocks.navigate,
}));

vi.mock('zmp-sdk/apis', () => ({
  openChat: mocks.openChat,
}));

vi.mock('@/store/userStore', () => ({
  useUserStore: () => ({
    userInfo: {
      avatar: 'https://example.com/avatar.jpg',
      name: 'Nguyễn Văn An',
    },
  }),
}));

vi.mock('@/utils/homeScrollRestoration', () => ({
  consumeHomeScrollRestoration: mocks.consumeHomeScrollRestoration,
  restoreHomeScrollPosition: mocks.restoreHomeScrollPosition,
  saveHomeScrollPosition: mocks.saveHomeScrollPosition,
}));

describe('IndexPage action contracts', () => {
  beforeEach(() => {
    mocks.consumeHomeScrollRestoration.mockReturnValue(null);
    mocks.openChat.mockResolvedValue(undefined);
  });

  it('keeps the existing route and navigation-state mapping', () => {
    render(<IndexPage />);

    const banner = screen.getByRole('img', { name: /Banner giới thiệu Phường Tùng Thiện/i });
    expect(banner.getAttribute('width')).toBe('2048');
    expect(banner.getAttribute('height')).toBe('768');
    expect(banner.classList.contains('home-hero-image')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /Đặt lịch/i }));
    expect(mocks.saveHomeScrollPosition).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).toHaveBeenCalledWith('/booking', undefined);

    const publicServiceCases = [
      ['Thủ tục hành chính', '/dvc'],
      ['An sinh xã hội', '/social-security'],
      ['Y tế', '/health'],
    ] as const;
    publicServiceCases.forEach(([title, path]) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${title}`) }));
      expect(mocks.navigate).toHaveBeenLastCalledWith(path, { state: { title } });
    });

    const educationButtons = screen.getAllByRole('button', { name: /^Giáo dục/ });
    fireEvent.click(educationButtons[0]);
    expect(mocks.navigate).toHaveBeenLastCalledWith('/education', {
      state: { title: 'Giáo dục' },
    });

    const exploreCases = [
      ['Trang TTĐT', '/ttdt'],
      ['Sự kiện', '/events'],
      ['Di tích', '/heritage'],
      ['Kiến thức CĐS', '/quiz'],
      ['Quy hoạch', '/planning'],
    ] as const;
    exploreCases.forEach(([title, path]) => {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${title}`) }));
      expect(mocks.navigate).toHaveBeenLastCalledWith(path, { state: { title } });
    });

    fireEvent.click(educationButtons[1]);
    expect(mocks.navigate).toHaveBeenLastCalledWith('/education', {
      state: { title: 'Giáo dục' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Tất cả' }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/dvc', undefined);
    fireEvent.click(screen.getByRole('button', { name: /Tìm hiểu thêm/i }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/dvc', undefined);
  });

  it('keeps feedback choices and their navigation state intact', () => {
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: /Phản ánh/i }));
    expect(screen.getByRole('dialog', { name: 'Chọn loại phản ánh' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Phản ánh thái độ phục vụ/i }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/feedback', {
      state: { type: 'SERVICE_ATTITUDE' },
    });
    expect(screen.queryByRole('dialog', { name: 'Chọn loại phản ánh' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Phản ánh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Phản ánh hiện trường/i }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/feedback', {
      state: { type: 'FIELD' },
    });
  });

  it('opens the configured OA chat with the existing message', async () => {
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: /Nhắn OA/i }));

    await waitFor(() => {
      expect(mocks.openChat).toHaveBeenCalledWith({
        type: 'oa',
        id: import.meta.env.VITE_ZALO_OA_ID,
        message: 'Xin chào, tôi cần hỗ trợ',
      });
    });
  });

  it('restores a saved home scroll position on mount', () => {
    mocks.consumeHomeScrollRestoration.mockReturnValue(420);
    render(<IndexPage />);

    expect(mocks.restoreHomeScrollPosition).toHaveBeenCalledWith(420);
  });

  it('keeps the OA web fallback when opening chat fails', async () => {
    const windowOpen = vi.spyOn(window, 'open').mockImplementation(() => null);
    mocks.openChat.mockRejectedValueOnce(new Error('SDK unavailable'));
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: /Nhắn OA/i }));

    await waitFor(() => {
      expect(windowOpen).toHaveBeenCalledWith(
        `https://zalo.me/${import.meta.env.VITE_ZALO_OA_ID}`,
        '_blank'
      );
    });
    windowOpen.mockRestore();
  });
});
