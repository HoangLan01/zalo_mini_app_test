import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import FeedbackCreatePage from '@/pages/feedback/create';
import BookingCreatePage from '@/pages/booking/create';

const mocks = vi.hoisted(() => ({
  apiCall: vi.fn().mockResolvedValue({}),
  uploadFeedbackImages: vi
    .fn()
    .mockResolvedValue(['https://res.cloudinary.com/demo/image/upload/photo.jpg']),
  navigate: vi.fn(),
  snackbar: vi.fn(),
  locationState: { type: 'FIELD' } as { type?: 'FIELD' | 'SERVICE_ATTITUDE' } | undefined,
}));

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
  DatePicker: ({ title }: { title: string }) => <button type="button">{title}</button>,
  useLocation: () => ({ state: mocks.locationState }),
  useNavigate: () => mocks.navigate,
  useSnackbar: () => ({ openSnackbar: mocks.snackbar }),
}));

vi.mock('zmp-sdk/apis', () => ({
  authorize: vi.fn(),
  chooseImage: vi.fn(),
  getLocation: vi.fn(),
}));

vi.mock('@/services/api', () => ({
  apiCall: mocks.apiCall,
  uploadFeedbackImages: mocks.uploadFeedbackImages,
}));

describe('Phase 05 citizen workflow contracts', () => {
  beforeEach(() => {
    mocks.locationState = { type: 'FIELD' };
    mocks.apiCall.mockResolvedValue({});
    mocks.uploadFeedbackImages.mockResolvedValue([
      'https://res.cloudinary.com/demo/image/upload/photo.jpg',
    ]);
  });

  it('keeps the field feedback validation and request payload intact', async () => {
    render(<FeedbackCreatePage />);

    fireEvent.change(screen.getByLabelText(/Tiêu đề/), {
      target: { value: 'Đèn đường bị hỏng' },
    });
    fireEvent.change(screen.getByLabelText(/Danh mục/), { target: { value: 'HA_TANG' } });
    fireEvent.change(screen.getByLabelText(/Số điện thoại liên hệ/), {
      target: { value: '0912345678' },
    });
    fireEvent.change(screen.getByLabelText(/Nội dung/), {
      target: { value: 'Đèn đường trước cổng trường đã hỏng nhiều ngày.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi phản ánh' }));

    await waitFor(() => expect(mocks.apiCall).toHaveBeenCalledTimes(1));
    expect(mocks.uploadFeedbackImages).toHaveBeenCalledWith([]);
    expect(mocks.apiCall).toHaveBeenCalledWith('/api/feedbacks', {
      method: 'POST',
      body: JSON.stringify({
        type: 'FIELD',
        title: 'Đèn đường bị hỏng',
        category: 'HA_TANG',
        contactPhone: '0912345678',
        description: 'Đèn đường trước cổng trường đã hỏng nhiều ngày.',
        imageUrls: ['https://res.cloudinary.com/demo/image/upload/photo.jpg'],
      }),
    });
    expect(mocks.navigate).toHaveBeenCalledWith('/feedback', {
      replace: true,
      state: { type: 'FIELD' },
    });
  });

  it('keeps the booking request fields and route replacement behavior intact', async () => {
    vi.useFakeTimers();
    const today = new Date();
    const expectedDate = `${today.getFullYear()}-${`${today.getMonth() + 1}`.padStart(2, '0')}-${`${today.getDate()}`.padStart(2, '0')}`;
    render(<BookingCreatePage />);

    fireEvent.change(screen.getByLabelText(/Họ và tên/), { target: { value: 'Nguyễn Văn A' } });
    fireEvent.change(screen.getByLabelText(/Số điện thoại/), { target: { value: '0912345678' } });
    fireEvent.change(screen.getByLabelText(/Lĩnh vực cần tư vấn/), {
      target: { value: 'HO_TICH' },
    });
    fireEvent.click(screen.getByRole('button', { name: '8:00' }));
    fireEvent.change(screen.getByLabelText(/Nội dung cần tư vấn/), {
      target: { value: 'Tư vấn thủ tục khai sinh' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Đặt lịch hẹn' }));

    await vi.waitFor(() => expect(mocks.apiCall).toHaveBeenCalledTimes(1));
    expect(mocks.apiCall).toHaveBeenCalledWith('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        field: 'HO_TICH',
        preferredDate: expectedDate,
        preferredTime: '08:00',
        description: 'Tư vấn thủ tục khai sinh',
        contactName: 'Nguyễn Văn A',
        contactPhone: '0912345678',
      }),
    });
    await vi.advanceTimersByTimeAsync(1000);
    expect(mocks.navigate).toHaveBeenCalledWith('/booking', { replace: true });
    vi.useRealTimers();
  });
});
