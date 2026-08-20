import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  openOutApp: vi.fn(),
  openWebview: vi.fn(),
}));

vi.mock('zmp-sdk/apis', () => ({
  getAccessToken: vi.fn(),
  getPhoneNumber: vi.fn(),
  getUserInfo: vi.fn(),
  openOutApp: mocks.openOutApp,
  openWebview: mocks.openWebview,
}));

import { openExternalUrl } from '@/utils/zaloHelper';

describe('openExternalUrl', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.openOutApp.mockResolvedValue(undefined);
    mocks.openWebview.mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: 'Zalo/24.08 Android',
    });
  });

  it('awaits the Zalo WebView API for a valid article URL', async () => {
    await expect(openExternalUrl('https://officialaccount.me/article/123')).resolves.toBe(true);

    expect(mocks.openWebview).toHaveBeenCalledWith({
      url: 'https://officialaccount.me/article/123',
      config: { style: 'normal' },
    });
    expect(mocks.openOutApp).not.toHaveBeenCalled();
  });

  it('falls back to the external browser when Zalo WebView rejects', async () => {
    mocks.openWebview.mockRejectedValueOnce(new Error('WebView unavailable'));

    await expect(openExternalUrl('https://officialaccount.me/article/123')).resolves.toBe(true);
    expect(mocks.openOutApp).toHaveBeenCalledWith({
      url: 'https://officialaccount.me/article/123',
    });
  });

  it('opens synchronously in a standard web browser without calling Zalo SDK', async () => {
    Object.defineProperty(navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 Chrome/126.0.0.0 Safari/537.36',
    });
    const windowOpen = vi.spyOn(window, 'open').mockImplementation(() => window);

    await expect(openExternalUrl('https://officialaccount.me/article/123')).resolves.toBe(true);
    expect(windowOpen).toHaveBeenCalledWith(
      'https://officialaccount.me/article/123',
      '_blank',
      'noopener,noreferrer'
    );
    expect(mocks.openWebview).not.toHaveBeenCalled();
    windowOpen.mockRestore();
  });

  it('rejects non-http URLs without invoking a navigation API', async () => {
    await expect(openExternalUrl('javascript:alert(1)')).resolves.toBe(false);
    expect(mocks.openWebview).not.toHaveBeenCalled();
    expect(mocks.openOutApp).not.toHaveBeenCalled();
  });
});
