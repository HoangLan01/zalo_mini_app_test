import '../setup';
import { prismaMock } from '../setup';
import * as specialTopicService from '../../services/specialTopic.service';

const topic = {
  id: 'topic-1',
  slug: 'chuyen-de-1',
  title: 'Chuyên đề 1',
  description: 'Mô tả',
  status: 'PUBLISHED' as const,
  version: 1,
  allowRetake: true,
  timeLimitSeconds: 600,
  opensAt: new Date('2026-08-01T00:00:00.000Z'),
  closesAt: new Date('2026-09-01T00:00:00.000Z'),
  closedAt: null,
  archivedAt: null,
};

const questions = [
  {
    id: 'question-1',
    content: 'Câu hỏi số 1?',
    points: 1,
    order: 0,
    explanation: 'Lời giải câu 1',
    options: [
      { id: 'option-1', content: 'Đáp án đúng', order: 0, isCorrect: true },
      { id: 'option-2', content: 'Đáp án sai', order: 1, isCorrect: false },
    ],
  },
  {
    id: 'question-2',
    content: 'Câu hỏi số 2?',
    points: 2,
    order: 1,
    explanation: null,
    options: [
      { id: 'option-3', content: 'Đáp án sai', order: 0, isCorrect: false },
      { id: 'option-4', content: 'Đáp án đúng', order: 1, isCorrect: true },
    ],
  },
];

const submittedResult = {
  id: 'attempt-1',
  topicId: topic.id,
  participantId: 'participant-1',
  clientAttemptId: '11111111-1111-4111-8111-111111111111',
  topicVersion: 1,
  score: 3,
  maxScore: 3,
  timeTaken: 30,
  status: 'SUBMITTED' as const,
  startedAt: new Date('2026-08-10T00:00:00.000Z'),
  submittedAt: new Date('2026-08-10T00:00:30.000Z'),
  topic: {
    id: topic.id,
    slug: topic.slug,
    title: topic.title,
    description: topic.description,
  },
  answers: [
    {
      id: 'answer-1',
      questionId: 'question-1',
      selectedOptionId: 'option-1',
      isCorrect: true,
      pointsAwarded: 1,
      questionContent: 'Câu hỏi số 1?',
      selectedOptionContent: 'Đáp án đúng',
      correctOptionContent: 'Đáp án đúng',
      explanation: 'Lời giải câu 1',
    },
    {
      id: 'answer-2',
      questionId: 'question-2',
      selectedOptionId: 'option-4',
      isCorrect: true,
      pointsAwarded: 2,
      questionContent: 'Câu hỏi số 2?',
      selectedOptionContent: 'Đáp án đúng',
      correctOptionContent: 'Đáp án đúng',
      explanation: null,
    },
  ],
};

describe('specialTopic.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    specialTopicService.clearSpecialTopicScoringCache();
  });

  it('computes upcoming, open and ended states from the schedule', () => {
    expect(specialTopicService.getEffectiveTopicStatus(topic, new Date('2026-07-01'))).toBe(
      'UPCOMING'
    );
    expect(specialTopicService.getEffectiveTopicStatus(topic, new Date('2026-08-10'))).toBe('OPEN');
    expect(specialTopicService.getEffectiveTopicStatus(topic, new Date('2026-09-02'))).toBe(
      'ENDED'
    );
  });

  it('registers a participant with a hashed opaque token and department snapshot', async () => {
    prismaMock.specialTopic.findFirst.mockResolvedValue(topic as any);
    prismaMock.department.findFirst.mockResolvedValue({
      id: 'department-1',
      name: 'Văn phòng',
    } as any);
    prismaMock.specialTopicParticipant.create.mockResolvedValue({
      id: 'participant-1',
      topicId: topic.id,
      fullName: 'Nguyễn Văn A',
      departmentId: 'department-1',
      departmentNameSnapshot: 'Văn phòng',
      consentAcceptedAt: new Date('2026-08-10T00:00:00.000Z'),
      createdAt: new Date('2026-08-10T00:00:00.000Z'),
    } as any);

    const result = await specialTopicService.registerParticipant(
      topic.slug,
      { fullName: '  Nguyễn   Văn A  ', departmentId: 'department-1', consentAccepted: true },
      new Date('2026-08-10T00:00:00.000Z')
    );

    expect(result.participantToken).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(prismaMock.specialTopicParticipant.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          fullName: 'Nguyễn Văn A',
          normalizedName: 'nguyen van a',
          departmentNameSnapshot: 'Văn phòng',
          accessTokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
        }),
      })
    );
    const storedHash = (prismaMock.specialTopicParticipant.create.mock.calls[0][0] as any).data
      .accessTokenHash;
    expect(storedHash).not.toBe(result.participantToken);
  });

  it('starts an idempotent attempt and never exposes correct-answer flags', async () => {
    prismaMock.specialTopic.findFirst.mockResolvedValue(topic as any);
    prismaMock.specialTopicAttempt.findUnique.mockResolvedValue(null);
    prismaMock.specialTopicQuestion.findMany.mockResolvedValue(questions as any);
    prismaMock.specialTopicAttempt.upsert.mockResolvedValue({
      id: 'attempt-1',
      topicId: topic.id,
      participantId: 'participant-1',
      clientAttemptId: '11111111-1111-4111-8111-111111111111',
      topicVersion: 1,
      score: 0,
      maxScore: 3,
      timeTaken: 0,
      status: 'IN_PROGRESS',
      startedAt: new Date('2026-08-10T00:00:00.000Z'),
      submittedAt: null,
    } as any);

    const result = await specialTopicService.startAttempt(
      topic.slug,
      'participant-1',
      topic.id,
      '11111111-1111-4111-8111-111111111111',
      new Date('2026-08-10T00:00:00.000Z')
    );

    expect(result.questions).toHaveLength(2);
    expect(result.questions[0].options[0]).toEqual({
      id: 'option-1',
      content: 'Đáp án đúng',
      order: 0,
    });
    expect(result.questions[0].options[0]).not.toHaveProperty('isCorrect');
    expect(prismaMock.specialTopicAttempt.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { clientAttemptId: '11111111-1111-4111-8111-111111111111' },
        create: expect.objectContaining({ maxScore: 3, topicVersion: 1 }),
      })
    );
  });

  it('claims and stores one complete submission, then returns the detailed result', async () => {
    const inProgressAttempt = {
      id: 'attempt-1',
      topicId: topic.id,
      participantId: 'participant-1',
      topicVersion: 1,
      score: 0,
      maxScore: 3,
      timeTaken: 0,
      status: 'IN_PROGRESS',
      startedAt: new Date('2026-08-10T00:00:00.000Z'),
      submittedAt: null,
      topic,
    };
    prismaMock.specialTopicAttempt.findFirst
      .mockResolvedValueOnce(inProgressAttempt as any)
      .mockResolvedValueOnce(submittedResult as any);
    prismaMock.specialTopicQuestion.findMany.mockResolvedValue(questions as any);
    prismaMock.specialTopicAttempt.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.specialTopicAnswer.createMany.mockResolvedValue({ count: 2 });
    prismaMock.$transaction.mockImplementation(async (callback) => callback(prismaMock));

    const result = await specialTopicService.submitAttempt(
      'attempt-1',
      'participant-1',
      {
        answers: [
          { questionId: 'question-1', selectedOptionId: 'option-1' },
          { questionId: 'question-2', selectedOptionId: 'option-4' },
        ],
      },
      new Date('2026-08-10T00:00:30.000Z')
    );

    expect(result.score).toBe(3);
    expect(result.correctCount).toBe(2);
    expect(result.answers[0]).toEqual(
      expect.objectContaining({
        questionContent: 'Câu hỏi số 1?',
        selectedOptionContent: 'Đáp án đúng',
        correctOptionContent: 'Đáp án đúng',
        explanation: 'Lời giải câu 1',
      })
    );
    expect(prismaMock.specialTopicAttempt.updateMany).toHaveBeenCalledWith({
      where: { id: 'attempt-1', participantId: 'participant-1', status: 'IN_PROGRESS' },
      data: expect.objectContaining({ score: 3, maxScore: 3, status: 'SUBMITTED' }),
    });
    expect(prismaMock.specialTopicAnswer.createMany).toHaveBeenCalledWith({
      data: expect.arrayContaining([
        expect.objectContaining({ attemptId: 'attempt-1', questionId: 'question-1' }),
      ]),
    });
  });

  it('returns the persisted result when the same submission is retried', async () => {
    prismaMock.specialTopicAttempt.findFirst
      .mockResolvedValueOnce({ ...submittedResult, topic } as any)
      .mockResolvedValueOnce(submittedResult as any);

    const result = await specialTopicService.submitAttempt('attempt-1', 'participant-1', {
      answers: [],
    });

    expect(result.score).toBe(3);
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(prismaMock.specialTopicAnswer.createMany).not.toHaveBeenCalled();
  });

  it('does not rewrite answers when another request wins the submission race', async () => {
    prismaMock.specialTopicAttempt.findFirst
      .mockResolvedValueOnce({
        id: 'attempt-1',
        topicId: topic.id,
        participantId: 'participant-1',
        topicVersion: 1,
        status: 'IN_PROGRESS',
        startedAt: new Date('2026-08-10T00:00:00.000Z'),
        topic,
      } as any)
      .mockResolvedValueOnce(submittedResult as any);
    prismaMock.specialTopicQuestion.findMany.mockResolvedValue(questions as any);
    prismaMock.specialTopicAttempt.updateMany.mockResolvedValue({ count: 0 });
    prismaMock.$transaction.mockImplementation(async (callback) => callback(prismaMock));

    const result = await specialTopicService.submitAttempt(
      'attempt-1',
      'participant-1',
      {
        answers: [
          { questionId: 'question-1', selectedOptionId: 'option-1' },
          { questionId: 'question-2', selectedOptionId: 'option-4' },
        ],
      },
      new Date('2026-08-10T00:00:30.000Z')
    );

    expect(result.score).toBe(3);
    expect(prismaMock.specialTopicAnswer.createMany).not.toHaveBeenCalled();
  });

  it('rejects an incomplete submission before the deadline', async () => {
    prismaMock.specialTopicAttempt.findFirst.mockResolvedValue({
      id: 'attempt-1',
      topicId: topic.id,
      participantId: 'participant-1',
      topicVersion: 1,
      status: 'IN_PROGRESS',
      startedAt: new Date('2026-08-10T00:00:00.000Z'),
      topic,
    } as any);
    prismaMock.specialTopicQuestion.findMany.mockResolvedValue(questions as any);

    await expect(
      specialTopicService.submitAttempt(
        'attempt-1',
        'participant-1',
        { answers: [{ questionId: 'question-1', selectedOptionId: 'option-1' }] },
        new Date('2026-08-10T00:00:30.000Z')
      )
    ).rejects.toMatchObject({ code: 'INCOMPLETE_ATTEMPT', statusCode: 400 });
  });

  it('accepts a partial answer set after the server-side deadline and marks it expired', async () => {
    const expiredTopic = { ...topic, timeLimitSeconds: 10 };
    prismaMock.specialTopicAttempt.findFirst
      .mockResolvedValueOnce({
        id: 'attempt-1',
        topicId: topic.id,
        participantId: 'participant-1',
        topicVersion: 1,
        status: 'IN_PROGRESS',
        startedAt: new Date('2026-08-10T00:00:00.000Z'),
        topic: expiredTopic,
      } as any)
      .mockResolvedValueOnce({
        ...submittedResult,
        status: 'EXPIRED',
        score: 1,
        timeTaken: 10,
      } as any);
    prismaMock.specialTopicQuestion.findMany.mockResolvedValue(questions as any);
    prismaMock.specialTopicAttempt.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.specialTopicAnswer.createMany.mockResolvedValue({ count: 2 });
    prismaMock.$transaction.mockImplementation(async (callback) => callback(prismaMock));

    await specialTopicService.submitAttempt(
      'attempt-1',
      'participant-1',
      { answers: [{ questionId: 'question-1', selectedOptionId: 'option-1' }] },
      new Date('2026-08-10T00:00:30.000Z')
    );

    expect(prismaMock.specialTopicAttempt.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'EXPIRED', timeTaken: 10 }),
      })
    );
    expect(prismaMock.specialTopicAnswer.createMany).toHaveBeenCalledWith({
      data: expect.arrayContaining([
        expect.objectContaining({ questionId: 'question-2', selectedOptionId: null }),
      ]),
    });
  });
});
