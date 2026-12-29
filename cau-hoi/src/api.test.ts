import { describe, expect, it, vi } from 'vitest';
import { ApiError, submitAttemptWithRetry } from './api';
import type { AttemptResult } from './types';

const result = {
  attempt: {
    id: 'attempt-1',
    topicId: 'topic-1',
    participantId: 'participant-1',
    status: 'SUBMITTED',
    startedAt: '2026-09-01T00:00:00.000Z',
    submittedAt: '2026-09-01T00:00:10.000Z',
  },
  topic: {
    id: 'topic-1',
    slug: 'chuyen-de-1',
    title: 'Chuyên đề 1',
    description: null,
    allowRetake: true,
  },
  score: 1,
  maxScore: 1,
  timeTaken: 10,
  correctCount: 1,
  incorrectCount: 0,
  answers: [],
} satisfies AttemptResult;

describe('submitAttemptWithRetry', () => {
  it('retries network/5xx errors with the same attempt and payload', async () => {
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new ApiError('Mất mạng'))
      .mockRejectedValueOnce(new ApiError('Máy chủ bận', 503, 'SERVICE_UNAVAILABLE'))
      .mockResolvedValue(result);
    const sleep = vi.fn().mockResolvedValue(undefined);
    const onRetry = vi.fn();
    const answers = [{ questionId: 'question-1', selectedOptionId: 'option-1' }];

    const response = await submitAttemptWithRetry(
      'attempt-1',
      'participant-token',
      answers,
      onRetry,
      submit,
      sleep
    );

    expect(response).toBe(result);
    expect(submit).toHaveBeenCalledTimes(3);
    expect(submit).toHaveBeenNthCalledWith(1, 'attempt-1', 'participant-token', answers);
    expect(onRetry.mock.calls.map((call) => call[0])).toEqual([1, 2]);
    expect(sleep.mock.calls.map((call) => call[0])).toEqual([500, 1000]);
  });

  it('does not retry validation or other 4xx errors', async () => {
    const error = new ApiError('Bài chưa đủ câu', 400, 'INCOMPLETE_ATTEMPT');
    const submit = vi.fn().mockRejectedValue(error);
    const sleep = vi.fn();

    await expect(
      submitAttemptWithRetry('attempt-1', 'token', [], undefined, submit, sleep)
    ).rejects.toBe(error);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });
});
