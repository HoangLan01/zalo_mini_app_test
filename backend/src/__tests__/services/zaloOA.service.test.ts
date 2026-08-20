import axios from 'axios';
import { prisma } from '../../server';

jest.mock('axios');
jest.mock('../../server', () => ({
  prisma: {
    oAToken: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
      update: jest.fn(),
    },
  },
}));
jest.mock('../../utils/logger', () => ({
  __esModule: true,
  default: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

const { getOAToken } = jest.requireActual(
  '../../services/zaloOA.service'
) as typeof import('../../services/zaloOA.service');

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedTokenStore = prisma.oAToken as jest.Mocked<typeof prisma.oAToken>;

describe('getOAToken', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = {
      ...originalEnv,
      ZALO_APP_ID: 'app-id',
      ZALO_APP_SECRET: 'app-secret',
      ZALO_OA_ACCESS_TOKEN: 'env-access',
      ZALO_OA_REFRESH_KEY: 'env-refresh',
    };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('keeps a database token instead of overwriting it with stale env values', async () => {
    mockedTokenStore.findUnique.mockResolvedValue({
      id: 'default',
      accessToken: 'db-access',
      refreshToken: 'db-refresh',
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(getOAToken()).resolves.toBe('db-access');
    expect(mockedTokenStore.upsert).not.toHaveBeenCalled();
  });

  it('seeds the token store from env when no database token exists', async () => {
    mockedTokenStore.findUnique.mockResolvedValue(null);
    mockedTokenStore.upsert.mockResolvedValue({
      id: 'default',
      accessToken: 'env-access',
      refreshToken: 'env-refresh',
      expiresAt: new Date(Date.now() + 25 * 60 * 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    await expect(getOAToken()).resolves.toBe('env-access');
    expect(mockedTokenStore.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'default' },
        create: expect.objectContaining({
          accessToken: 'env-access',
          refreshToken: 'env-refresh',
        }),
      })
    );
  });

  it('stores both rotated tokens when the database token is expiring', async () => {
    mockedTokenStore.findUnique.mockResolvedValue({
      id: 'default',
      accessToken: 'db-access',
      refreshToken: 'db-refresh',
      expiresAt: new Date(Date.now() + 60 * 1000),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    mockedAxios.post.mockResolvedValue({
      data: {
        access_token: 'rotated-access',
        refresh_token: 'rotated-refresh',
        expires_in: '90000',
      },
    });
    mockedTokenStore.update.mockResolvedValue({} as never);

    await expect(getOAToken()).resolves.toBe('rotated-access');
    expect(mockedTokenStore.update).toHaveBeenCalledWith({
      where: { id: 'default' },
      data: expect.objectContaining({
        accessToken: 'rotated-access',
        refreshToken: 'rotated-refresh',
      }),
    });
  });
});
