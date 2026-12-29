import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { saveAttemptAccess } from './storage';
import type { AttemptResult, AttemptSession } from './types';

const jsonResponse = (data: unknown, status = 200) =>
  Promise.resolve(
    new Response(JSON.stringify(status < 400 ? { success: true, data } : data), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  );

const session: AttemptSession = {
  attempt: {
    id: '22222222-2222-4222-8222-222222222222',
    topicId: 'topic-1',
    participantId: 'participant-1',
    clientAttemptId: '11111111-1111-4111-8111-111111111111',
    topicVersion: 1,
    score: 0,
    maxScore: 2,
    timeTaken: 0,
    status: 'IN_PROGRESS',
    startedAt: '2026-09-01T00:00:00.000Z',
    submittedAt: null,
  },
  topic: {
    id: 'topic-1',
    slug: 'chuyen-de-1',
    title: 'Chuyên đề 1',
    description: 'Mô tả chuyên đề',
    allowRetake: true,
    timeLimitSeconds: null,
    opensAt: null,
    closesAt: null,
  },
  questions: [
    {
      id: 'question-1',
      content: 'Câu hỏi thứ nhất?',
      points: 1,
      order: 0,
      options: [
        { id: 'option-1', content: 'Đáp án A', order: 0 },
        { id: 'option-2', content: 'Đáp án B', order: 1 },
      ],
    },
    {
      id: 'question-2',
      content: 'Câu hỏi thứ hai?',
      points: 1,
      order: 1,
      options: [
        { id: 'option-3', content: 'Đáp án C', order: 0 },
        { id: 'option-4', content: 'Đáp án D', order: 1 },
      ],
    },
  ],
};

const result: AttemptResult = {
  attempt: {
    id: session.attempt.id,
    topicId: 'topic-1',
    participantId: 'participant-1',
    status: 'SUBMITTED',
    startedAt: session.attempt.startedAt,
    submittedAt: '2026-09-01T00:00:20.000Z',
  },
  topic: {
    id: 'topic-1',
    slug: 'chuyen-de-1',
    title: 'Chuyên đề 1',
    description: 'Mô tả chuyên đề',
    allowRetake: true,
  },
  score: 1,
  maxScore: 2,
  timeTaken: 20,
  correctCount: 1,
  incorrectCount: 1,
  answers: [
    {
      id: 'answer-1',
      questionId: 'question-1',
      selectedOptionId: 'option-1',
      isCorrect: true,
      pointsAwarded: 1,
      questionContent: 'Câu hỏi thứ nhất?',
      selectedOptionContent: 'Đáp án A',
      correctOptionContent: 'Đáp án A',
      explanation: 'Lời giải thứ nhất',
    },
    {
      id: 'answer-2',
      questionId: 'question-2',
      selectedOptionId: 'option-3',
      isCorrect: false,
      pointsAwarded: 0,
      questionContent: 'Câu hỏi thứ hai?',
      selectedOptionContent: 'Đáp án C',
      correctOptionContent: 'Đáp án D',
      explanation: 'Lời giải thứ hai',
    },
  ],
};

describe('public special-topic app', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  it('lists open and upcoming topics with explicit status text', async () => {
    vi.mocked(fetch).mockImplementation(() =>
      jsonResponse([
        {
          id: 'topic-1',
          slug: 'chuyen-de-1',
          title: 'Chuyên đề đang mở',
          description: 'Mô tả',
          allowRetake: true,
          timeLimitSeconds: 600,
          opensAt: null,
          closesAt: null,
          questionCount: 10,
          effectiveStatus: 'OPEN',
        },
        {
          id: 'topic-2',
          slug: 'chuyen-de-2',
          title: 'Chuyên đề sắp mở',
          description: null,
          allowRetake: false,
          timeLimitSeconds: null,
          opensAt: '2026-09-02T00:00:00Z',
          closesAt: null,
          questionCount: 5,
          effectiveStatus: 'UPCOMING',
        },
      ])
    );

    render(<App />);

    expect(await screen.findByText('Chuyên đề đang mở')).toBeInTheDocument();
    expect(screen.getByText('Đang mở')).toBeInTheDocument();
    expect(screen.getByText('Sắp mở')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tham gia ngay/ })).toBeInTheDocument();
  });

  it('validates identity fields before registration', async () => {
    window.history.replaceState({}, '', '/chuyen-de/chuyen-de-1');
    vi.mocked(fetch).mockImplementation((input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/api/special-topics/chuyen-de-1')) {
        return jsonResponse({
          id: 'topic-1',
          slug: 'chuyen-de-1',
          title: 'Chuyên đề 1',
          description: null,
          allowRetake: true,
          timeLimitSeconds: null,
          opensAt: null,
          closesAt: null,
          questionCount: 2,
          effectiveStatus: 'OPEN',
        });
      }
      return jsonResponse([{ id: 'department-1', code: 'VP', name: 'Văn phòng', order: 0 }]);
    });

    render(<App />);
    await screen.findByRole('heading', { name: 'Thông tin người tham gia' });
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận và bắt đầu/ }));

    const errorTitle = await screen.findByText('Vui lòng kiểm tra lại thông tin');
    await waitFor(() => expect(errorTitle.closest('.error-summary')).toHaveFocus());
    expect(screen.getAllByText('Nhập họ và tên đầy đủ.')).toHaveLength(2);
    expect(screen.getAllByText('Chọn đơn vị hoặc phòng ban.')).toHaveLength(2);
  });

  it('registers identity, starts one attempt and stores the opaque token', async () => {
    window.history.replaceState({}, '', '/chuyen-de/chuyen-de-1');
    vi.mocked(fetch).mockImplementation((input: RequestInfo | URL, options?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/api/special-topics/chuyen-de-1') && !options?.method) {
        return jsonResponse({
          id: 'topic-1',
          slug: 'chuyen-de-1',
          title: 'Chuyên đề 1',
          description: null,
          allowRetake: true,
          timeLimitSeconds: null,
          opensAt: null,
          closesAt: null,
          questionCount: 2,
          effectiveStatus: 'OPEN',
        });
      }
      if (url.endsWith('/api/special-topics/departments')) {
        return jsonResponse([{ id: 'department-1', code: 'VP', name: 'Văn phòng', order: 0 }]);
      }
      if (url.endsWith('/participants')) {
        return jsonResponse(
          {
            participantToken: 'opaque-participant-token',
            participant: {
              id: 'participant-1',
              topicId: 'topic-1',
              fullName: 'Nguyễn Văn A',
              departmentId: 'department-1',
              departmentNameSnapshot: 'Văn phòng',
              consentAcceptedAt: '2026-09-01T00:00:00Z',
              createdAt: '2026-09-01T00:00:00Z',
            },
          },
          201
        );
      }
      if (url.endsWith('/attempts')) return jsonResponse(session, 201);
      throw new Error(`Unexpected request: ${url}`);
    });

    render(<App />);
    await screen.findByRole('heading', { name: 'Thông tin người tham gia' });
    fireEvent.change(screen.getByLabelText(/Họ và tên/), { target: { value: 'Nguyễn Văn A' } });
    fireEvent.change(screen.getByLabelText(/Đơn vị\/phòng ban/), {
      target: { value: 'department-1' },
    });
    fireEvent.click(screen.getByLabelText(/Tôi đồng ý cung cấp/));
    fireEvent.click(screen.getByRole('button', { name: /Xác nhận và bắt đầu/ }));

    await waitFor(() => expect(window.location.pathname).toBe(`/lam-bai/${session.attempt.id}`));
    expect(
      localStorage.getItem(`tung-thien-special-topic:attempt-token:${session.attempt.id}`)
    ).toBe('opaque-participant-token');
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(4);
  });

  it('keeps answers locally, submits once and shows the complete result immediately', async () => {
    window.history.replaceState({}, '', `/lam-bai/${session.attempt.id}`);
    saveAttemptAccess(session.attempt.id, 'participant-token', session);
    vi.mocked(fetch).mockImplementation((_input, options) => {
      if (options?.method === 'POST') return jsonResponse(result);
      return jsonResponse(session);
    });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Đáp án A/ }));
    expect(screen.getByText('Đã chọn')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Câu tiếp/ }));
    fireEvent.click(screen.getByRole('button', { name: /Đáp án C/ }));
    fireEvent.click(screen.getByRole('button', { name: /Kiểm tra bài/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Gửi bài$/ }));

    expect(await screen.findByText('Toàn bộ bài làm')).toBeInTheDocument();
    expect(screen.getByText('Lời giải thứ nhất')).toBeInTheDocument();
    expect(screen.getByText('Chưa đúng')).toBeInTheDocument();
    expect(window.location.pathname).toBe(`/ket-qua/${session.attempt.id}`);
    expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1);
  });

  it('does not auto-submit before the first server deadline calculation', async () => {
    const timedSession: AttemptSession = {
      ...session,
      attempt: { ...session.attempt, startedAt: new Date().toISOString() },
      topic: { ...session.topic, timeLimitSeconds: 600 },
    };
    window.history.replaceState({}, '', `/lam-bai/${timedSession.attempt.id}`);
    saveAttemptAccess(timedSession.attempt.id, 'participant-token', timedSession);

    render(<App />);
    await screen.findByRole('heading', { name: 'Câu 1/2' });
    await new Promise((resolve) => setTimeout(resolve, 1400));

    expect(vi.mocked(fetch)).not.toHaveBeenCalled();
    expect(screen.getByRole('timer')).toHaveTextContent('09:');
  });
});
