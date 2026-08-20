import axios from 'axios';
import logger from '../../utils/logger';
import { getOAToken } from '../../services/zaloOA.service';
import { getOAArticleDetail, getOAArticles, OAArticle } from '../../services/article.service';

jest.mock('axios');
jest.mock('../../services/zaloOA.service', () => ({
  getOAToken: jest.fn(),
}));
jest.mock('../../utils/logger', () => ({
  __esModule: true,
  default: {
    warn: jest.fn(),
  },
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedGetOAToken = getOAToken as jest.MockedFunction<typeof getOAToken>;
const mockedLogger = logger as jest.Mocked<typeof logger>;

describe('getOAArticles', () => {
  it('returns an empty result without calling Zalo when no OA token is available', async () => {
    mockedGetOAToken.mockResolvedValue('');

    await expect(getOAArticles()).resolves.toEqual({ articles: [], total: 0 });
    expect(mockedAxios.get).not.toHaveBeenCalled();
    expect(mockedLogger.warn).toHaveBeenCalledWith('No OA token available, cannot fetch articles');
  });

  it('requests normal OA articles with the requested offset and limit', async () => {
    const media = {
      id: 'article-1',
      title: 'Article 1',
      thumb: 'https://example.com/thumb.jpg',
      status: 'show',
      type: 'normal',
      total_view: 12,
      link_view: 'https://zalo.me/article-1',
      create_date: 1,
      update_date: 2,
    };
    const article: OAArticle = {
      id: 'article-1',
      title: 'Article 1',
      description: '',
      thumb: 'https://example.com/thumb.jpg',
      status: 1,
      type: 0,
      total_view: 12,
      share_url: 'https://zalo.me/article-1',
      created_date: 1,
      updated_date: 2,
    };
    mockedGetOAToken.mockResolvedValue('oa-token');
    mockedAxios.get.mockResolvedValue({
      data: {
        error: 0,
        message: 'Success',
        data: { medias: [media], total: 1 },
      },
    });

    await expect(getOAArticles(5, 3)).resolves.toEqual({ articles: [article], total: 1 });
    expect(mockedAxios.get).toHaveBeenCalledWith('https://openapi.zalo.me/v2.0/article/getslice', {
      headers: { access_token: 'oa-token' },
      params: { offset: 5, limit: 3, type: 'normal' },
    });
  });

  it('returns an empty result when Zalo reports an API error', async () => {
    mockedGetOAToken.mockResolvedValue('oa-token');
    mockedAxios.get.mockResolvedValue({
      data: { error: -201, message: 'Invalid access token' },
    });

    await expect(getOAArticles()).resolves.toEqual({ articles: [], total: 0 });
    expect(mockedLogger.warn).toHaveBeenCalledWith('Zalo OA Article API error:', {
      error: -201,
      message: 'Invalid access token',
    });
  });

  it('normalizes OA article detail content blocks', async () => {
    mockedGetOAToken.mockResolvedValue('oa-token');
    mockedAxios.get.mockResolvedValue({
      data: {
        error: 0,
        message: 'Success',
        data: {
          id: 'article-1',
          type: 'normal',
          title: 'Article 1',
          author: 'UBND Phường Tùng Thiện',
          description: 'Description',
          cover: { photo_url: 'https://example.com/cover.jpg' },
          status: 'show',
          total_view: 12,
          total_share: 2,
          total_like: 3,
          total_comment: 4,
          link_view: 'https://officialaccount.me/article-1',
          body: [
            { type: 'text', content: '<p>Content</p>' },
            { type: 'image', url: 'https://example.com/image.jpg', caption: 'Caption' },
            { type: 'unknown', value: 'ignored' },
          ],
        },
      },
    });

    await expect(getOAArticleDetail('article-1')).resolves.toEqual({
      id: 'article-1',
      type: 'normal',
      title: 'Article 1',
      author: 'UBND Phường Tùng Thiện',
      description: 'Description',
      coverImage: 'https://example.com/cover.jpg',
      status: 'show',
      total_view: 12,
      total_share: 2,
      total_like: 3,
      total_comment: 4,
      share_url: 'https://officialaccount.me/article-1',
      body: [
        { type: 'text', content: '<p>Content</p>' },
        { type: 'image', url: 'https://example.com/image.jpg', caption: 'Caption' },
      ],
    });
    expect(mockedAxios.get).toHaveBeenCalledWith('https://openapi.zalo.me/v2.0/article/getdetail', {
      headers: { access_token: 'oa-token' },
      params: { id: 'article-1' },
    });
  });
});
