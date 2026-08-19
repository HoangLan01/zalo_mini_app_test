import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ComingSoon from '@/components/ComingSoon';
import DvcPage from '@/pages/dvc';
import IhanoiPage from '@/pages/ihanoi';
import QuizIndexPage from '@/pages/quiz';
import QuizResultPage from '@/pages/quiz/result';
import QuizTakePage from '@/pages/quiz/take';
import TtdtPage from '@/pages/ttdt';
import VneidPage from '@/pages/vneid';

const mocks = vi.hoisted(() => {
  const attempt = {
    id: 'attempt-1',
    status: 'IN_PROGRESS' as const,
    score: 0,
    maxScore: 1,
    timeTaken: 0,
    startedAt: new Date().toISOString(),
  };
  const quizSet = {
    id: 'set-1',
    topicId: 'topic-1',
    title: 'An toàn trên môi trường số',
    timeLimit: 300,
    status: 'PUBLISHED' as const,
    version: 1,
    order: 1,
    attempt,
    questions: [
      {
        id: 'question-1',
        content: 'Mật khẩu nào an toàn hơn?',
        type: 'MULTIPLE_CHOICE' as const,
        points: 1,
        order: 1,
        options: [
          { id: 'option-1', content: 'Mật khẩu dài và riêng biệt', order: 1 },
          { id: 'option-2', content: 'Dùng chung một mật khẩu', order: 2 },
        ],
      },
    ],
  };

  return {
    attempt,
    quizSet,
    locationState: { setId: 'set-1' } as { setId?: string } | undefined,
    navigate: vi.fn(),
    snackbar: vi.fn(),
    openExternalUrl: vi.fn(),
    quizState: {
      topics: [
        {
          id: 'topic-1',
          slug: 'an-toan-so',
          title: 'An toàn số',
          description: 'Kiến thức bảo vệ tài khoản.',
          order: 1,
          _count: { sets: 1 },
        },
      ],
      sets: [quizSet],
      currentSet: quizSet,
      currentAttempt: attempt,
      result: null as any,
      leaderboard: [] as any[],
      isLoading: false,
      error: null,
      fetchTopics: vi.fn().mockResolvedValue(undefined),
      fetchSetsByTopic: vi.fn().mockResolvedValue(undefined),
      fetchSet: vi.fn().mockResolvedValue(quizSet),
      startAttempt: vi.fn().mockResolvedValue(attempt),
      submitAttempt: vi.fn().mockResolvedValue(attempt),
      fetchResult: vi.fn(),
      fetchLeaderboard: vi.fn(),
      clearError: vi.fn(),
    },
  };
});

vi.mock('zmp-ui', () => ({
  Page: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Box: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div {...props}>{children}</div>
  ),
  Text: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p {...props}>{children}</p>
  ),
  useLocation: () => ({ state: mocks.locationState }),
  useNavigate: () => mocks.navigate,
  useSnackbar: () => ({ openSnackbar: mocks.snackbar }),
}));

vi.mock('react-router-dom', () => ({
  useLocation: () => ({ state: mocks.locationState }),
}));

vi.mock('@/store/quizStore', () => ({
  useQuizStore: () => mocks.quizState,
}));

vi.mock('@/utils/zaloHelper', () => ({
  openExternalUrl: mocks.openExternalUrl,
}));

describe('Phase 06 quiz, external link and placeholder contracts', () => {
  beforeEach(() => {
    mocks.locationState = { setId: 'set-1' };
    mocks.attempt.startedAt = new Date().toISOString();
    mocks.quizSet.timeLimit = 300;
    mocks.quizState.currentSet = mocks.quizSet;
    mocks.quizState.currentAttempt = mocks.attempt;
    mocks.quizState.result = null;
    mocks.quizState.leaderboard = [];
    mocks.quizState.fetchSet.mockResolvedValue(mocks.quizSet);
    mocks.quizState.submitAttempt.mockResolvedValue(mocks.attempt);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps topic selection and quiz-set navigation state intact', async () => {
    render(<QuizIndexPage />);

    await waitFor(() => expect(mocks.quizState.fetchTopics).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByRole('button', { name: /An toàn số/ }));
    await waitFor(() => expect(mocks.quizState.fetchSetsByTopic).toHaveBeenCalledWith('topic-1'));

    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu làm bài' }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/quiz-take', {
      state: { setId: 'set-1' },
    });
  });

  it('keeps answers, attempt id and manual-submit payload intact', async () => {
    render(<QuizTakePage />);

    await waitFor(() => expect(mocks.quizState.fetchSet).toHaveBeenCalledWith('set-1'));
    const selectedOption = screen.getByRole('button', { name: /Mật khẩu dài và riêng biệt/ });
    fireEvent.click(selectedOption);
    expect(selectedOption.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('Đã chọn')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Nộp bài' }));
    const dialog = screen.getByRole('dialog', { name: 'Xác nhận nộp bài' });
    expect(
      within(dialog)
        .getAllByRole('button')
        .map((button) => button.textContent)
        .filter(Boolean)
    ).toEqual(['Kiểm tra lại', 'Nộp ngay']);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Nộp ngay' }));

    await waitFor(() => expect(mocks.quizState.submitAttempt).toHaveBeenCalledTimes(1));
    expect(mocks.quizState.submitAttempt).toHaveBeenCalledWith('attempt-1', {
      timeTaken: expect.any(Number),
      expired: false,
      answers: [{ questionId: 'question-1', selectedOptionId: 'option-1' }],
    });
    expect(mocks.navigate).toHaveBeenLastCalledWith('/quiz-result', {
      state: { setId: 'set-1' },
      replace: true,
    });
  });

  it('keeps the deadline-driven timer and question progress contract intact', async () => {
    mocks.attempt.startedAt = new Date().toISOString();
    mocks.quizSet.timeLimit = 300;

    render(<QuizTakePage />);
    await waitFor(() => expect(screen.getByRole('timer').textContent).toContain('05:00'));
    expect(
      screen.getByRole('progressbar', { name: 'Tiến độ câu hỏi' }).getAttribute('aria-valuenow')
    ).toBe('1');
  });

  it('keeps result score, time, answer status and back route intact', async () => {
    mocks.quizState.result = {
      ...mocks.attempt,
      status: 'SUBMITTED',
      score: 1,
      maxScore: 1,
      timeTaken: 42,
      quizSet: {
        id: 'set-1',
        title: 'An toàn trên môi trường số',
        timeLimit: 300,
        topic: { id: 'topic-1', title: 'An toàn số' },
      },
      answers: [
        {
          id: 'answer-1',
          questionId: 'question-1',
          selectedOptionId: 'option-1',
          isCorrect: true,
          pointsAwarded: 1,
          questionContent: 'Mật khẩu nào an toàn hơn?',
          selectedOptionContent: 'Mật khẩu dài và riêng biệt',
          correctOptionContent: 'Mật khẩu dài và riêng biệt',
        },
      ],
    };
    mocks.quizState.leaderboard = [
      {
        id: 'attempt-1',
        score: 1,
        maxScore: 1,
        timeTaken: 42,
        submittedAt: new Date().toISOString(),
        user: { id: 'user-1', displayName: 'Nguyễn Văn A' },
      },
    ];

    render(<QuizResultPage />);
    await waitFor(() => expect(mocks.quizState.fetchResult).toHaveBeenCalledWith('set-1'));
    expect(screen.getAllByText('0 phút 42 giây')).toHaveLength(2);
    expect(screen.getByText('Đúng')).toBeTruthy();
    expect(screen.getByText('Bạn')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Về danh sách chủ đề' }));
    expect(mocks.navigate).toHaveBeenLastCalledWith('/quiz');
  });

  it('keeps all external targets, timeout fallback and retry actions intact', async () => {
    vi.useFakeTimers();
    render(
      <>
        <DvcPage />
        <IhanoiPage />
        <VneidPage />
        <TtdtPage />
      </>
    );

    expect(mocks.openExternalUrl.mock.calls.map(([url]) => url)).toEqual([
      'https://dichvucong.gov.vn',
      'https://ihanoi.gov.vn',
      'https://vneid.gov.vn',
      'https://tungthien.hanoi.gov.vn/',
    ]);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Mở lại Dịch vụ công' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mở iHanoi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu VNeID' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mở lại Trang TTDT' }));

    expect(mocks.openExternalUrl.mock.calls.map(([url]) => url)).toEqual([
      'https://dichvucong.gov.vn',
      'https://ihanoi.gov.vn',
      'https://vneid.gov.vn',
      'https://tungthien.hanoi.gov.vn/',
      'https://dichvucong.gov.vn',
      'https://ihanoi.gov.vn',
      'https://vneid.gov.vn',
      'https://tungthien.hanoi.gov.vn/',
    ]);
  });

  it('keeps ComingSoon title and back behavior intact', () => {
    render(<ComingSoon title="Giáo dục" />);

    expect(screen.getAllByText('Giáo dục').length).toBeGreaterThan(0);
    fireEvent.click(
      within(screen.getByRole('main', { name: 'Nội dung chính' })).getByRole('button', {
        name: 'Quay lại',
      })
    );
    expect(mocks.navigate).toHaveBeenCalledWith(-1);
  });
});
