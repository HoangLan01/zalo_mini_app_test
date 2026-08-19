import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import EventsIndexPage from '@/pages/events';
import EventsDetailPage from '@/pages/events/detail';
import HeritageIndexPage from '@/pages/heritage';
import HeritageDetailPage from '@/pages/heritage/detail';

const mocks = vi.hoisted(() => {
  const event = {
    id: 'event/01',
    title: 'Lễ hội chuyển đổi số',
    description: '<h2>Giới thiệu</h2><p>Nội dung an toàn</p><script>window.bad = true</script>',
    thumbnailUrl: 'https://example.com/event.jpg',
    imageUrls: ['https://example.com/event.jpg', 'https://example.com/event-gallery.jpg'],
    category: 'LE_HOI',
    location: 'Nhà văn hóa Phường Tùng Thiện',
    startAt: '2026-08-20T01:00:00.000Z',
    endAt: '2026-08-20T03:00:00.000Z',
    organizer: 'UBND Phường Tùng Thiện',
    contactInfo: '024 1234 5678',
    status: 'upcoming',
  };
  const heritages = [
    {
      id: 'heritage-1',
      name: 'Đình Thanh Vị',
      address: 'Tổ dân phố Thanh Vị',
      coverImage: 'https://example.com/thanh-vi.jpg',
      shortDesc: 'Di tích lịch sử lâu đời.',
      description: '<p><strong>Nội dung di tích</strong></p>',
      gallery: ['https://example.com/heritage-gallery.jpg'],
    },
    {
      id: 'heritage-2',
      name: 'Đền Mẫu Phường Tùng Thiện',
      address: 'Khu dân cư số 2',
      coverImage: 'https://example.com/den-mau.jpg',
      shortDesc: 'Không gian văn hóa tâm linh.',
      description: '<p>Nội dung đền Mẫu</p>',
      gallery: [],
    },
  ];

  return {
    event,
    heritages,
    eventState: {
      events: [event],
      currentEvent: event,
      isLoading: false,
      error: null as string | null,
      fetchEvents: vi.fn(),
      fetchEvent: vi.fn().mockResolvedValue(event),
    },
    heritageState: {
      heritages,
      getHeritageById: vi.fn((id: string) => heritages.find((item) => item.id === id)),
    },
    locationState: undefined as { id?: string } | undefined,
    navigate: vi.fn(),
  };
});

vi.mock('zmp-ui', () => ({
  Page: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Box: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Text: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props}>{children}</p>
  ),
  useLocation: () => ({ state: mocks.locationState }),
  useNavigate: () => mocks.navigate,
}));

vi.mock('@/store/eventStore', () => ({
  eventCategoryLabel: (category: string) => (category === 'LE_HOI' ? 'Lễ hội' : category),
  useEventStore: () => mocks.eventState,
}));

vi.mock('@/store/heritageStore', () => ({
  useHeritageStore: (selector: (state: typeof mocks.heritageState) => unknown) =>
    selector(mocks.heritageState),
}));

describe('Phase 04 content page contracts', () => {
  beforeEach(() => {
    mocks.locationState = undefined;
    mocks.eventState.events = [mocks.event];
    mocks.eventState.currentEvent = mocks.event;
    mocks.eventState.isLoading = false;
    mocks.eventState.error = null;
    mocks.eventState.fetchEvent.mockResolvedValue(mocks.event);
    window.history.replaceState({}, '', '/');
  });

  it('keeps event status filtering and list-to-detail navigation intact', async () => {
    render(<EventsIndexPage />);

    await waitFor(() => {
      expect(mocks.eventState.fetchEvents).toHaveBeenCalledWith('upcoming');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Đang diễn ra' }));
    expect(mocks.eventState.fetchEvents).toHaveBeenLastCalledWith('ongoing');

    fireEvent.click(screen.getByRole('button', { name: /Lễ hội chuyển đổi số/ }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/events-detail?id=event%2F01', {
      state: { id: 'event/01' },
    });
  });

  it('keeps event query fallback and sanitized rich HTML rendering', async () => {
    window.history.replaceState({}, '', '/events-detail?id=event%2F01');
    render(<EventsDetailPage />);

    await waitFor(() => {
      expect(mocks.eventState.fetchEvent).toHaveBeenCalledWith('event/01');
    });
    expect(screen.getByRole('heading', { name: 'Lễ hội chuyển đổi số' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Giới thiệu' })).toBeTruthy();
    expect(document.querySelector('script')).toBeNull();
    expect(screen.getByRole('img', { name: 'Ảnh sự kiện 1' })).toBeTruthy();
  });

  it('keeps heritage search, clear and navigation state behavior intact', () => {
    render(<HeritageIndexPage />);

    const search = screen.getByRole('searchbox', { name: 'Tìm kiếm di tích' });
    fireEvent.change(search, { target: { value: 'Thanh Vị' } });
    expect(screen.getByRole('button', { name: /Đình Thanh Vị/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Đền Mẫu/ })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Xóa nội dung tìm kiếm' }));
    fireEvent.click(screen.getByRole('button', { name: /Đền Mẫu Phường Tùng Thiện/ }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/heritage-detail', {
      state: { id: 'heritage-2' },
    });
  });

  it('keeps heritage detail lookup and existing HTML/gallery data', () => {
    mocks.locationState = { id: 'heritage-1' };
    render(<HeritageDetailPage />);

    expect(mocks.heritageState.getHeritageById).toHaveBeenCalledWith('heritage-1');
    expect(screen.getByRole('heading', { name: 'Đình Thanh Vị' })).toBeTruthy();
    expect(screen.getByText('Nội dung di tích').tagName).toBe('STRONG');
    expect(screen.getByRole('img', { name: 'Ảnh di tích 1' })).toBeTruthy();
  });
});
