import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import IndexPage from '@/pages/index';

const mocks = vi.hoisted(() => ({
  consumeHomeScrollRestoration: vi.fn(),
  fetchArticles: vi.fn(),
  followOA: vi.fn(),
  navigate: vi.fn(),
  openChat: vi.fn(),
  openExternalUrl: vi.fn(),
  restoreHomeScrollPosition: vi.fn(),
  saveHomeScrollPosition: vi.fn(),
  showToast: vi.fn(),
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
  followOA: mocks.followOA,
  openChat: mocks.openChat,
  showToast: mocks.showToast,
}));

vi.mock('@/store/userStore', () => ({
  useUserStore: () => ({
    userInfo: {
      avatar: 'https://example.com/avatar.jpg',
      name: 'Nguyễn Văn An',
    },
  }),
}));

vi.mock('@/store/newsStore', () => ({
  useNewsStore: () => ({
    articles: [],
    isLoading: false,
    fetchArticles: mocks.fetchArticles,
  }),
}));

vi.mock('@/utils/homeScrollRestoration', () => ({
  consumeHomeScrollRestoration: mocks.consumeHomeScrollRestoration,
  restoreHomeScrollPosition: mocks.restoreHomeScrollPosition,
  saveHomeScrollPosition: mocks.saveHomeScrollPosition,
}));

vi.mock('@/utils/zaloHelper', () => ({
  openExternalUrl: mocks.openExternalUrl,
}));

describe('IndexPage action contracts', () => {
  beforeEach(() => {
    mocks.consumeHomeScrollRestoration.mockReturnValue(null);
    mocks.fetchArticles.mockResolvedValue(undefined);
    mocks.followOA.mockResolvedValue(undefined);
    mocks.openChat.mockResolvedValue(undefined);
    mocks.showToast.mockResolvedValue(undefined);
  });

  it('renders six categories with only quick actions expanded by default', () => {
    render(<IndexPage />);

    const banner = screen.getByRole('img', { name: /Banner giới thiệu Phường Tùng Thiện/i });
    expect(banner.getAttribute('width')).toBe('2048');
    expect(banner.getAttribute('height')).toBe('768');
    expect(banner.classList.contains('home-hero-image')).toBe(true);

    const categoryNames = [
      'Thao tác nhanh',
      'Dịch vụ công',
      'Tiện ích công dân',
      'Truyền thông - Tri thức',
      'An sinh - Xã hội',
      'Văn hóa - Du lịch',
    ];
    categoryNames.forEach((name, index) => {
      expect(screen.getByRole('button', { name }).getAttribute('aria-expanded')).toBe(
        index === 0 ? 'true' : 'false'
      );
    });

    expect(screen.getByRole('button', { name: 'Phản ánh kiến nghị' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Đặt lịch làm việc' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Nhắn OA trực tuyến' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cổng DVC Quốc gia' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Kinh tế - Việc làm' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Dịch vụ công' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tiện ích công dân' }));
    expect(screen.getByRole('button', { name: 'Dịch vụ công' }).getAttribute('aria-expanded')).toBe(
      'true'
    );
    expect(
      screen.getByRole('button', { name: 'Tiện ích công dân' }).getAttribute('aria-expanded')
    ).toBe('true');
    expect(screen.getByRole('button', { name: 'Cổng DVC Quốc gia' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Thủ tục hành chính' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Thao tác nhanh' }));
    expect(
      screen.getByRole('button', { name: 'Thao tác nhanh' }).getAttribute('aria-expanded')
    ).toBe('false');
    expect(screen.queryByRole('button', { name: 'Đặt lịch làm việc' })).toBeNull();
  });

  it('keeps internal navigation, public-service WebViews, and view-all contracts', () => {
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Đặt lịch làm việc' }));
    expect(mocks.saveHomeScrollPosition).toHaveBeenCalledTimes(1);
    expect(mocks.navigate).toHaveBeenCalledWith('/booking', undefined);

    fireEvent.click(screen.getByRole('button', { name: 'Dịch vụ công' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cổng DVC Quốc gia' }));
    expect(mocks.openExternalUrl).toHaveBeenCalledWith('https://dichvucong.gov.vn');
    fireEvent.click(screen.getByRole('button', { name: 'Văn bản Chính phủ' }));
    expect(mocks.openExternalUrl).toHaveBeenLastCalledWith('https://vanban.chinhphu.vn/');
    fireEvent.click(screen.getByRole('button', { name: 'Văn bản chỉ đạo điều hành' }));
    expect(mocks.openExternalUrl).toHaveBeenLastCalledWith(
      'https://tungthien.hanoi.gov.vn/van-ban-chi-dao-dieu-hanh'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tiện ích công dân' }));
    const citizenWebViews = [
      ['Tra cứu phạt nguội', 'https://canhsatgiaothong.bocongan.gov.vn/tra-cuu-phat-nguoi'],
      ['Bản đồ Bus', 'https://map.busmap.vn/hn'],
      ['Điểm ngập úng', 'https://thoatnuochanoi.vn/ungngap'],
      ['Bình dân học vụ số', 'https://www.binhdanhocvuso.gov.vn/'],
    ] as const;

    citizenWebViews.forEach(([title, url]) => {
      fireEvent.click(screen.getByRole('button', { name: title }));
      expect(mocks.openExternalUrl).toHaveBeenLastCalledWith(url);
    });

    fireEvent.click(screen.getByRole('button', { name: 'An sinh - Xã hội' }));
    const socialSecurityWebViews = [
      ['Tra cứu bệnh', 'https://suckhoedoisong.vn/tra-cuu-benh.htm'],
      ['Tra cứu BHXH', 'https://baohiemxahoi.gov.vn/tracuu/Pages/tra-cuu-ho-gia-dinh.aspx'],
    ] as const;

    socialSecurityWebViews.forEach(([title, url]) => {
      fireEvent.click(screen.getByRole('button', { name: title }));
      expect(mocks.openExternalUrl).toHaveBeenLastCalledWith(url);
    });

    const statefulPaths = new Set([
      '/dvc',
      '/events',
      '/health',
      '/heritage',
      '/quiz',
      '/social-security',
      '/ttdt',
    ]);
    const categoryCases = [
      {
        category: 'Tiện ích công dân',
        services: [
          ['Thủ tục hành chính', '/dvc'],
          ['Tra cứu hồ sơ DVC', '/dvc'],
          ['Chứng thực điện tử', '/dvc'],
        ],
      },
      {
        category: 'Truyền thông - Tri thức',
        services: [
          ['Trang thông tin điện tử', '/ttdt'],
          ['Kiến thức CĐS (Thi trắc nghiệm)', '/quiz'],
          ['Sự kiện & Thông báo', '/events'],
        ],
      },
      {
        category: 'Văn hóa - Du lịch',
        services: [
          ['Di tích lịch sử & Di sản', '/heritage'],
          ['Lễ hội truyền thống', '/events'],
          ['Du lịch cộng đồng', '/heritage'],
        ],
      },
    ] as const;

    categoryCases.forEach(({ category, services }) => {
      if (category !== 'Tiện ích công dân') {
        fireEvent.click(screen.getByRole('button', { name: category }));
      }
      services.forEach(([title, path]) => {
        fireEvent.click(screen.getByRole('button', { name: title }));
        expect(mocks.navigate).toHaveBeenLastCalledWith(
          path,
          statefulPaths.has(path) ? { state: { title } } : undefined
        );
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Xem tất cả' }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/news', undefined);
  });

  it('keeps feedback choices and their navigation state intact', () => {
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Phản ánh kiến nghị' }));
    expect(screen.getByRole('dialog', { name: 'Chọn loại phản ánh' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Phản ánh thái độ phục vụ/i }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/feedback', {
      state: { type: 'SERVICE_ATTITUDE' },
    });
    expect(screen.queryByRole('dialog', { name: 'Chọn loại phản ánh' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Phản ánh kiến nghị' }));
    fireEvent.click(screen.getByRole('button', { name: /Phản ánh hiện trường/i }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/feedback', {
      state: { type: 'FIELD' },
    });
  });

  it('opens the configured OA chat with the existing message', async () => {
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Nhắn OA trực tuyến' }));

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

  it('loads news on mount and removes the retired admin banner', () => {
    render(<IndexPage />);

    expect(mocks.fetchArticles).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { name: 'Tin tức tổng hợp' })).toBeTruthy();
    expect(screen.queryByText('Hành chính hiện đại - Phục vụ người dân')).toBeNull();
  });

  it('renders the Phase 06 sections after news in the approved order', () => {
    render(<IndexPage />);

    const headings = [
      screen.getByRole('heading', { name: 'Tin tức tổng hợp' }),
      screen.getByRole('heading', { name: 'Báo điện tử' }),
      screen.getByRole('heading', { name: 'Địa chỉ các cơ quan' }),
      screen.getByRole('heading', {
        name: 'Nhấn Quan tâm OA để nhận thông báo mới nhất từ phường',
      }),
    ];

    headings.slice(0, -1).forEach((heading, index) => {
      expect(heading.compareDocumentPosition(headings[index + 1])).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING
      );
    });
  });

  it('keeps the OA web fallback when opening chat fails', async () => {
    const windowOpen = vi.spyOn(window, 'open').mockImplementation(() => null);
    mocks.openChat.mockRejectedValueOnce(new Error('SDK unavailable'));
    render(<IndexPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Nhắn OA trực tuyến' }));

    await waitFor(() => {
      expect(windowOpen).toHaveBeenCalledWith(
        `https://zalo.me/${import.meta.env.VITE_ZALO_OA_ID}`,
        '_blank'
      );
    });
    windowOpen.mockRestore();
  });
});
