import { getAccessToken, getPhoneNumber, getUserInfo, openOutApp, openWebview } from 'zmp-sdk/apis';

export function logDevError(message: string, error: unknown) {
  if (import.meta.env.DEV) {
    console.error(message, error);
  }
}

export async function getZaloUserInfo() {
  try {
    const { userInfo } = await getUserInfo();
    return userInfo;
  } catch (error) {
    logDevError('Error fetching Zalo User Info:', error);
    return null;
  }
}

export async function getZaloAccessToken(): Promise<string | null> {
  try {
    const accessToken = await getAccessToken();

    if (typeof accessToken === 'string') {
      return accessToken;
    }

    if (accessToken && typeof accessToken === 'object' && 'accessToken' in accessToken) {
      const token = (accessToken as { accessToken?: unknown }).accessToken;
      return typeof token === 'string' ? token : null;
    }

    return null;
  } catch (error) {
    logDevError('Error fetching Access Token:', error);
    return null;
  }
}

export async function requestPhoneNumber(): Promise<string | null> {
  try {
    const { token } = await getPhoneNumber({});
    return token ?? null;
  } catch (error) {
    logDevError('Error requesting phone number token:', error);
    return null;
  }
}

const isStandardWebBrowser = () =>
  /Chrome|Safari|Firefox|Edge/i.test(navigator.userAgent) && !/Zalo/i.test(navigator.userAgent);

export async function openExternalUrl(url: string): Promise<boolean> {
  const normalizedUrl = url.trim();

  if (!/^https?:\/\//i.test(normalizedUrl)) {
    logDevError('Invalid external URL:', normalizedUrl);
    return false;
  }

  if (isStandardWebBrowser()) {
    return window.open(normalizedUrl, '_blank', 'noopener,noreferrer') !== null;
  }

  try {
    await openWebview({ url: normalizedUrl, config: { style: 'normal' } });
    return true;
  } catch (webviewError) {
    logDevError('Error opening Webview:', webviewError);

    try {
      await openOutApp({ url: normalizedUrl });
      return true;
    } catch (outAppError) {
      logDevError('Error opening external app:', outAppError);
      return false;
    }
  }
}
