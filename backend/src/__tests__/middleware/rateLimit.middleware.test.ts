/**
 * Unit tests for rateLimit middleware
 */
import { Request, Response, NextFunction } from 'express';
import {
  adminLoginRateLimiter,
  globalRateLimiter,
  globalIpRateLimiter,
  specialTopicRegistrationIpRateLimiter,
  specialTopicStartIpRateLimiter,
  specialTopicSubmitIpRateLimiter,
  specialTopicSubmitTokenRateLimiter,
  zaloLoginRateLimiter,
} from '../../middleware/rateLimit.middleware';
import jwt from 'jsonwebtoken';

jest.mock('jsonwebtoken');

describe('rateLimit.middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockReq = {
      ip: '127.0.0.1',
      get: jest.fn().mockReturnValue(undefined),
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
      setHeader: jest.fn(),
    };
    nextFunction = jest.fn();

    process.env.JWT_SECRET = 'test-secret';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should call next for a valid request under the limit', async () => {
    await globalRateLimiter(mockReq as Request, mockRes as Response, nextFunction);
    expect(nextFunction).toHaveBeenCalled();
  });

  it('should use JWT token for key generation if provided', async () => {
    (mockReq.get as jest.Mock).mockReturnValue('Bearer valid-token');
    (jwt.verify as jest.Mock).mockReturnValue({ userId: 'user-123', role: 'ADMIN' });

    await globalRateLimiter(mockReq as Request, mockRes as Response, nextFunction);
    expect(nextFunction).toHaveBeenCalled();
    expect(jwt.verify).toHaveBeenCalledWith('valid-token', 'test-secret');
  });

  it('should fallback to IP if JWT is invalid', async () => {
    (mockReq.get as jest.Mock).mockReturnValue('Bearer invalid-token');
    (jwt.verify as jest.Mock).mockImplementation(() => {
      throw new Error('Invalid token');
    });

    await globalRateLimiter(mockReq as Request, mockRes as Response, nextFunction);
    expect(nextFunction).toHaveBeenCalled();
  });

  it('skips the lower generic quota for public special-topic routes', async () => {
    const hallRequest = {
      ...mockReq,
      ip: '203.0.113.206',
      path: '/special-topics/chuyen-de-1/attempts',
    } as Request;

    await Promise.all(
      Array.from({ length: 1500 }, () =>
        globalRateLimiter(hallRequest, mockRes as Response, nextFunction)
      )
    );

    expect(nextFunction).toHaveBeenCalledTimes(1500);
    expect(mockRes.status).not.toHaveBeenCalledWith(429);
  });

  it('globalIpRateLimiter should strictly use IP and not verify JWT', async () => {
    (mockReq.get as jest.Mock).mockReturnValue('Bearer valid-token');

    await globalIpRateLimiter(mockReq as Request, mockRes as Response, nextFunction);
    expect(nextFunction).toHaveBeenCalled();
    // IpLimiter uses getIpOnlyKey, so it should not verify tokens
    expect(jwt.verify).not.toHaveBeenCalled();
  });

  it('allows more than 200 Zalo logins from one hall IP', async () => {
    await Promise.all(
      Array.from({ length: 250 }, () =>
        zaloLoginRateLimiter(
          { ...mockReq, ip: '203.0.113.200' } as Request,
          mockRes as Response,
          nextFunction
        )
      )
    );

    expect(nextFunction).toHaveBeenCalledTimes(250);
    expect(mockRes.status).not.toHaveBeenCalledWith(429);
  });

  it('allows the expected full quiz journey for 250 users behind one hall IP', async () => {
    await Promise.all(
      Array.from({ length: 250 * 8 }, () =>
        globalIpRateLimiter(
          { ...mockReq, ip: '203.0.113.202' } as Request,
          mockRes as Response,
          nextFunction
        )
      )
    );

    expect(nextFunction).toHaveBeenCalledTimes(2000);
    expect(mockRes.status).not.toHaveBeenCalledWith(429);
  });

  it('keeps the admin login limit strict on a shared IP', async () => {
    mockReq = { ...mockReq, ip: '203.0.113.201' };

    for (let requestNumber = 0; requestNumber < 31; requestNumber += 1) {
      await adminLoginRateLimiter(mockReq as Request, mockRes as Response, nextFunction);
    }

    expect(nextFunction).toHaveBeenCalledTimes(30);
    expect(mockRes.status).toHaveBeenCalledWith(429);
  });

  it('allows 500 registrations and 500 attempt starts from one hall IP', async () => {
    const hallIp = '203.0.113.203';

    await Promise.all(
      Array.from({ length: 500 }, () =>
        specialTopicRegistrationIpRateLimiter(
          { ...mockReq, ip: hallIp } as Request,
          mockRes as Response,
          nextFunction
        )
      )
    );
    await Promise.all(
      Array.from({ length: 500 }, () =>
        specialTopicStartIpRateLimiter(
          { ...mockReq, ip: hallIp } as Request,
          mockRes as Response,
          nextFunction
        )
      )
    );

    expect(nextFunction).toHaveBeenCalledTimes(1000);
    expect(mockRes.status).not.toHaveBeenCalledWith(429);
  });

  it('allows a 300-submission burst from one IP when attempts use distinct tokens', async () => {
    const hallIp = '203.0.113.204';

    await Promise.all(
      Array.from({ length: 300 }, (_, index) => {
        const request = {
          ...mockReq,
          ip: hallIp,
          get: jest.fn().mockReturnValue(`Bearer participant-token-${index}`),
        } as unknown as Request;
        return Promise.all([
          specialTopicSubmitIpRateLimiter(request, mockRes as Response, nextFunction),
          specialTopicSubmitTokenRateLimiter(request, mockRes as Response, nextFunction),
        ]);
      })
    );

    expect(nextFunction).toHaveBeenCalledTimes(600);
    expect(mockRes.status).not.toHaveBeenCalledWith(429);
  });

  it('limits repeated submits for the same participant token', async () => {
    const repeatedRequest = {
      ...mockReq,
      ip: '203.0.113.205',
      get: jest.fn().mockReturnValue('Bearer repeated-participant-token'),
    } as unknown as Request;

    for (let requestNumber = 0; requestNumber < 11; requestNumber += 1) {
      await specialTopicSubmitTokenRateLimiter(
        { ...repeatedRequest } as Request,
        mockRes as Response,
        nextFunction
      );
    }

    expect(nextFunction).toHaveBeenCalledTimes(10);
    expect(mockRes.status).toHaveBeenCalledWith(429);
  });
});
