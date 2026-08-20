import axios from 'axios';
import logger from '../utils/logger';
import { getOAToken } from './zaloOA.service';

export interface OAArticle {
  id: string;
  title: string;
  description: string;
  thumb: string;
  status: number;
  type: number;
  total_view: number;
  share_url: string;
  created_date: number;
  updated_date: number;
}

export type OAArticleContentBlock =
  | { type: 'text'; content: string }
  | { type: 'image'; url: string; caption?: string }
  | { type: 'video'; url?: string; video_id?: string; thumb?: string };

export interface OAArticleDetail {
  id: string;
  type: string;
  title: string;
  author: string;
  description: string;
  coverImage: string;
  status: string;
  body: OAArticleContentBlock[];
  total_view: number;
  total_share: number;
  total_like: number;
  total_comment: number;
  share_url: string;
}

interface OAArticleSliceResponse {
  error: number;
  message: string;
  data?: {
    medias: Array<{
      id: string;
      title: string;
      thumb: string;
      status: string;
      type: string;
      total_view: number;
      link_view: string;
      create_date: number;
      update_date: number;
    }>;
    total: number;
  };
}

interface OAArticleDetailResponse {
  error: number;
  message: string;
  data?: {
    id: string;
    type: string;
    title: string;
    author?: string;
    description?: string;
    cover?: {
      photo_url?: string;
    };
    status: string;
    body?: Array<Record<string, unknown>>;
    total_view?: number;
    total_share?: number;
    total_like?: number;
    total_comment?: number;
    link_view?: string;
  };
}

export const getOAArticles = async (
  offset = 0,
  limit = 10
): Promise<{ articles: OAArticle[]; total: number }> => {
  const token = await getOAToken();

  if (!token) {
    logger.warn('No OA token available, cannot fetch articles');
    return { articles: [], total: 0 };
  }

  const response = await axios.get<OAArticleSliceResponse>(
    'https://openapi.zalo.me/v2.0/article/getslice',
    {
      headers: { access_token: token },
      params: { offset, limit, type: 'normal' },
    }
  );

  if (response.data.error !== 0 || !response.data.data) {
    logger.warn('Zalo OA Article API error:', {
      error: response.data.error,
      message: response.data.message,
    });
    return { articles: [], total: 0 };
  }

  const articles = response.data.data.medias.map((media) => ({
    id: media.id,
    title: media.title,
    description: '',
    thumb: media.thumb,
    status: media.status === 'show' ? 1 : 0,
    type: media.type === 'video' ? 1 : 0,
    total_view: media.total_view,
    share_url: media.link_view,
    created_date: media.create_date,
    updated_date: media.update_date,
  }));

  return { articles, total: response.data.data.total };
};

const normalizeArticleBlock = (block: Record<string, unknown>): OAArticleContentBlock | null => {
  if (block.type === 'text' && typeof block.content === 'string') {
    return { type: 'text', content: block.content };
  }

  if (block.type === 'image' && typeof block.url === 'string') {
    return {
      type: 'image',
      url: block.url,
      ...(typeof block.caption === 'string' ? { caption: block.caption } : {}),
    };
  }

  if (block.type === 'video') {
    return {
      type: 'video',
      ...(typeof block.url === 'string' ? { url: block.url } : {}),
      ...(typeof block.video_id === 'string' ? { video_id: block.video_id } : {}),
      ...(typeof block.thumb === 'string' ? { thumb: block.thumb } : {}),
    };
  }

  return null;
};

export const getOAArticleDetail = async (articleId: string): Promise<OAArticleDetail | null> => {
  const token = await getOAToken();

  if (!token) {
    logger.warn('No OA token available, cannot fetch article detail');
    return null;
  }

  const response = await axios.get<OAArticleDetailResponse>(
    'https://openapi.zalo.me/v2.0/article/getdetail',
    {
      headers: { access_token: token },
      params: { id: articleId },
    }
  );

  const data = response.data.data;
  if (response.data.error !== 0 || !data) {
    logger.warn('Zalo OA Article Detail API error:', {
      error: response.data.error,
      message: response.data.message,
      articleId,
    });
    return null;
  }

  return {
    id: data.id,
    type: data.type,
    title: data.title,
    author: data.author || '',
    description: data.description || '',
    coverImage: data.cover?.photo_url || '',
    status: data.status,
    body: (data.body || [])
      .map(normalizeArticleBlock)
      .filter((block): block is OAArticleContentBlock => block !== null),
    total_view: data.total_view || 0,
    total_share: data.total_share || 0,
    total_like: data.total_like || 0,
    total_comment: data.total_comment || 0,
    share_url: data.link_view || '',
  };
};
