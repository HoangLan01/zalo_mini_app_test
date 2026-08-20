import request from 'supertest';
import app from '../../app';
import { getOAArticleDetail, getOAArticles } from '../../services/article.service';

jest.mock('../../services/article.service', () => ({
  getOAArticleDetail: jest.fn(),
  getOAArticles: jest.fn(),
}));

const mockedGetOAArticles = getOAArticles as jest.MockedFunction<typeof getOAArticles>;
const mockedGetOAArticleDetail = getOAArticleDetail as jest.MockedFunction<
  typeof getOAArticleDetail
>;

describe('GET /api/articles', () => {
  it('is public and returns the common success envelope', async () => {
    mockedGetOAArticles.mockResolvedValue({ articles: [], total: 0 });

    const response = await request(app).get('/api/articles?offset=4&limit=5');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: { articles: [], total: 0 },
    });
    expect(mockedGetOAArticles).toHaveBeenCalledWith(4, 5);
  });

  it('normalizes invalid offset and clamps limit to the OA maximum of 10', async () => {
    mockedGetOAArticles.mockResolvedValue({ articles: [], total: 0 });

    const response = await request(app).get('/api/articles?offset=-3&limit=999');

    expect(response.status).toBe(200);
    expect(mockedGetOAArticles).toHaveBeenCalledWith(0, 10);
  });

  it('uses defaults for non-numeric query parameters', async () => {
    mockedGetOAArticles.mockResolvedValue({ articles: [], total: 0 });

    const response = await request(app).get('/api/articles?offset=none&limit=none');

    expect(response.status).toBe(200);
    expect(mockedGetOAArticles).toHaveBeenCalledWith(0, 10);
  });

  it('returns a public article detail by id', async () => {
    mockedGetOAArticleDetail.mockResolvedValue({
      id: 'article/01',
      type: 'normal',
      title: 'Article',
      author: '',
      description: '',
      coverImage: '',
      status: 'show',
      body: [],
      total_view: 0,
      total_share: 0,
      total_like: 0,
      total_comment: 0,
      share_url: '',
    });

    const response = await request(app).get('/api/articles/article%2F01');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.id).toBe('article/01');
    expect(mockedGetOAArticleDetail).toHaveBeenCalledWith('article/01');
  });

  it('returns 404 when Zalo has no matching article detail', async () => {
    mockedGetOAArticleDetail.mockResolvedValue(null);

    const response = await request(app).get('/api/articles/missing');

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ARTICLE_NOT_FOUND');
  });
});
