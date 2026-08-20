import { getZaloAccessToken } from '../utils/zaloHelper';

const resolveBaseUrl = () => {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (import.meta.env.DEV) return 'http://localhost:3001';
  throw new Error('VITE_API_URL is required for non-development builds.');
};

const BASE_URL = resolveBaseUrl();
const JWT_KEY = 'mini_app_jwt';
const ENABLE_DEV_AUTH = import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_AUTH === 'true';

type ApiEnvelope<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export interface Article {
  id: string;
  title: string;
  description: string;
  thumb: string;
  share_url: string;
  status: number;
  total_view: number;
  created_date: number;
  updated_date: number;
}

export type ArticleContentBlock =
  | { type: 'text'; content: string }
  | { type: 'image'; url: string; caption?: string }
  | { type: 'video'; url?: string; video_id?: string; thumb?: string };

export interface ArticleDetail {
  id: string;
  type: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  status: string;
  body: ArticleContentBlock[];
  total_view: number;
  total_share: number;
  total_like: number;
  total_comment: number;
  share_url: string;
}

async function readApiResponse<T>(res: Response): Promise<T> {
  const json = (await res.json()) as ApiEnvelope<T>;
  if (!res.ok || !json.success) {
    throw new Error(json.success ? `API error: ${res.status}` : json.error.message);
  }

  return json.data;
}

async function loginWithDevUser(): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/auth/dev-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  const data = await readApiResponse<{ token: string }>(res);
  localStorage.setItem(JWT_KEY, data.token);
  return data.token;
}

async function loginWithZalo(): Promise<string> {
  const cached = localStorage.getItem(JWT_KEY);
  if (cached) return cached;

  const accessToken = await getZaloAccessToken();
  if (!accessToken) {
    if (ENABLE_DEV_AUTH) {
      return loginWithDevUser();
    }

    throw new Error(
      'Không lấy được Zalo access token. Vui lòng mở trong Zalo Mini App hoặc bật dev auth khi chạy local.'
    );
  }

  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessToken }),
  });

  const data = await readApiResponse<{ token: string }>(res);
  localStorage.setItem(JWT_KEY, data.token);
  return data.token;
}

export function clearApiToken() {
  localStorage.removeItem(JWT_KEY);
}

export async function fetchArticles(
  offset = 0,
  limit = 10
): Promise<{ articles: Article[]; total: number }> {
  const res = await fetch(`${BASE_URL}/api/articles?offset=${offset}&limit=${limit}`);
  return readApiResponse<{ articles: Article[]; total: number }>(res);
}

export async function fetchArticleDetail(articleId: string): Promise<ArticleDetail> {
  const res = await fetch(`${BASE_URL}/api/articles/${encodeURIComponent(articleId)}`);
  return readApiResponse<ArticleDetail>(res);
}

export async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  let token = await loginWithZalo();

  const doRequest = () =>
    fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

  let res = await doRequest();
  if (res.status === 401) {
    clearApiToken();
    token = await loginWithZalo();
    res = await doRequest();
  }

  return readApiResponse<T>(res);
}

export async function uploadFeedbackImages(filePaths: string[]): Promise<string[]> {
  if (filePaths.length === 0) return [];

  let token = await loginWithZalo();
  const formData = new FormData();

  for (const [index, filePath] of filePaths.entries()) {
    const response = await fetch(filePath);
    const blob = await response.blob();
    formData.append('files', blob, `feedback-${index + 1}.jpg`);
  }

  const doRequest = () =>
    fetch(`${BASE_URL}/api/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });

  let res = await doRequest();
  if (res.status === 401) {
    clearApiToken();
    token = await loginWithZalo();
    res = await doRequest();
  }

  const data = await readApiResponse<{ urls: string[] }>(res);
  return data.urls;
}
