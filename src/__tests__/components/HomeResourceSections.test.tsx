import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HomeResourceSections } from '@/components/HomeResourceSections';

const mocks = vi.hoisted(() => ({
  followOA: vi.fn(),
  openExternalUrl: vi.fn(),
  showToast: vi.fn(),
}));

vi.mock('zmp-sdk/apis', () => ({
  followOA: mocks.followOA,
  showToast: mocks.showToast,
}));

vi.mock('@/utils/zaloHelper', () => ({
  openExternalUrl: mocks.openExternalUrl,
}));

describe('HomeResourceSections', () => {
  beforeEach(() => {
    mocks.followOA.mockResolvedValue(undefined);
    mocks.showToast.mockResolvedValue(undefined);
  });

  const renderSections = () =>
    render(<HomeResourceSections oaId="oa-123" oaLogoSrc="/ward-logo.png" />);

  it('opens all approved newspaper links in the existing WebView helper', () => {
    renderSections();

    const cases = [
      ['Trang TTĐT Phường Tùng Thiện', 'https://tungthien.hanoi.gov.vn/'],
      ['Báo Hà nội mới', 'https://hanoimoi.vn/'],
      ['Báo và Phát thanh, Truyền hình Hà Nội', 'https://hanoionline.vn/'],
      ['An ninh Thủ đô', 'https://anninhthudo.vn/'],
      ['Quân đội nhân dân', 'https://www.qdnd.vn/'],
    ] as const;

    cases.forEach(([title, url]) => {
      fireEvent.click(screen.getByRole('button', { name: `Mở ${title} trong WebView` }));
      expect(mocks.openExternalUrl).toHaveBeenLastCalledWith(url);
    });
  });

  it('opens the three approved agency locations in Google Maps', () => {
    renderSections();

    const cases = [
      [
        'UBND Phường Tùng Thiện',
        'Số 66 đường Thanh Mỹ, TDP Thủ Trung, phường Tùng Thiện, TP Hà Nội',
      ],
      ['Công an Phường Tùng Thiện', 'Số 02 đường Đá Bạc, phường Tùng Thiện, TP Hà Nội'],
      [
        'Trạm Y tế Phường Tùng Thiện',
        'Số 97 đường Thanh Mỹ, TDP Thủ Trung, phường Tùng Thiện, TP Hà Nội',
      ],
    ] as const;

    cases.forEach(([title, address]) => {
      fireEvent.click(screen.getByRole('button', { name: `Mở bản đồ ${title}: ${address}` }));
      expect(mocks.openExternalUrl).toHaveBeenLastCalledWith(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${title}, ${address}`
        )}`
      );
    });
  });

  it('uses the configured OA id and exposes pending and success states', async () => {
    let resolveFollow: (() => void) | undefined;
    mocks.followOA.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        resolveFollow = resolve;
      })
    );
    renderSections();

    fireEvent.click(screen.getByRole('button', { name: 'Quan tâm' }));
    expect(mocks.followOA).toHaveBeenCalledWith({ id: 'oa-123', showDialogConfirm: true });
    expect(screen.getByRole('button', { name: 'Đang xử lý...' }).hasAttribute('disabled')).toBe(
      true
    );

    resolveFollow?.();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Đã quan tâm' }).hasAttribute('disabled')).toBe(
        true
      );
      expect(screen.getByRole('status').textContent).toContain('Đã quan tâm OA thành công.');
    });
  });

  it('keeps the follow action retryable and reports an SDK error', async () => {
    mocks.followOA.mockRejectedValueOnce(new Error('SDK unavailable'));
    renderSections();

    fireEvent.click(screen.getByRole('button', { name: 'Quan tâm' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Quan tâm' }).hasAttribute('disabled')).toBe(false);
      expect(screen.getByRole('status').textContent).toContain('Không thể quan tâm OA lúc này.');
      expect(mocks.showToast).toHaveBeenCalledWith({
        message: 'Không thể quan tâm OA. Vui lòng thử lại.',
      });
    });
  });
});
