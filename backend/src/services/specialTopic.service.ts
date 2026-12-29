import { createHash, randomBytes } from 'crypto';
import { SpecialTopicAttemptStatus, SpecialTopicStatus } from '@prisma/client';
import { prisma } from '../server';
import { AppError } from '../utils/appError';

type EffectiveTopicStatus = 'UPCOMING' | 'OPEN' | 'ENDED';

type ScoringOption = {
  id: string;
  content: string;
  order: number;
  isCorrect: boolean;
};

type ScoringQuestion = {
  id: string;
  content: string;
  points: number;
  order: number;
  explanation: string | null;
  options: ScoringOption[];
};

type AttemptResultRecord = {
  id: string;
  topicId: string;
  participantId: string;
  score: number;
  maxScore: number;
  timeTaken: number;
  status: SpecialTopicAttemptStatus;
  startedAt: Date;
  submittedAt: Date | null;
  topic: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    allowRetake: boolean;
  };
  answers: Array<{
    id: string;
    questionId: string;
    selectedOptionId: string | null;
    isCorrect: boolean;
    pointsAwarded: number;
    questionContent: string;
    selectedOptionContent: string | null;
    correctOptionContent: string | null;
    explanation: string | null;
  }>;
};

const scoringKeyCache = new Map<string, Promise<ScoringQuestion[]>>();

const resultInclude = {
  topic: {
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      allowRetake: true,
    },
  },
  answers: {
    orderBy: { createdAt: 'asc' as const },
    select: {
      id: true,
      questionId: true,
      selectedOptionId: true,
      isCorrect: true,
      pointsAwarded: true,
      questionContent: true,
      selectedOptionContent: true,
      correctOptionContent: true,
      explanation: true,
    },
  },
};

const cleanDisplayName = (value: string) => value.trim().replace(/\s+/g, ' ');

export const normalizeLookupText = (value: string) =>
  cleanDisplayName(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const hashParticipantToken = (token: string) =>
  createHash('sha256').update(token, 'utf8').digest('hex');

export const getEffectiveTopicStatus = (
  topic: {
    status: SpecialTopicStatus;
    opensAt: Date | null;
    closesAt: Date | null;
    closedAt: Date | null;
    archivedAt: Date | null;
  },
  now = new Date()
): EffectiveTopicStatus => {
  if (topic.archivedAt || topic.status === 'ARCHIVED' || topic.status === 'CLOSED') return 'ENDED';
  if (topic.status !== 'PUBLISHED') return 'ENDED';
  if (topic.opensAt && topic.opensAt.getTime() > now.getTime()) return 'UPCOMING';

  const endAt = topic.closedAt || topic.closesAt;
  if (endAt && endAt.getTime() <= now.getTime()) return 'ENDED';
  return 'OPEN';
};

const assertTopicOpen = (
  topic: {
    status: SpecialTopicStatus;
    opensAt: Date | null;
    closesAt: Date | null;
    closedAt: Date | null;
    archivedAt: Date | null;
  },
  now = new Date()
) => {
  if (getEffectiveTopicStatus(topic, now) !== 'OPEN') {
    throw new AppError('SPECIAL_TOPIC_NOT_OPEN', 'Chuyên đề hiện chưa mở hoặc đã kết thúc.', 409);
  }
};

const validateQuestionKey = (questions: ScoringQuestion[]) => {
  if (questions.length === 0) {
    throw new AppError('SPECIAL_TOPIC_MISSING_QUESTIONS', 'Chuyên đề chưa có câu hỏi.', 409);
  }

  for (const question of questions) {
    const correctCount = question.options.filter((option) => option.isCorrect).length;
    if (
      question.points < 1 ||
      question.options.length < 2 ||
      question.options.length > 10 ||
      correctCount !== 1
    ) {
      throw new AppError(
        'SPECIAL_TOPIC_INVALID_QUESTION',
        'Chuyên đề có câu hỏi hoặc đáp án chưa hợp lệ.',
        409
      );
    }
  }

  return questions;
};

const loadScoringKey = (topicId: string, version: number) => {
  const cacheKey = `${topicId}:${version}`;
  const existing = scoringKeyCache.get(cacheKey);
  if (existing) return existing;

  const pending = prisma.specialTopicQuestion
    .findMany({
      where: { topicId, archivedAt: null },
      orderBy: { order: 'asc' },
      select: {
        id: true,
        content: true,
        points: true,
        order: true,
        explanation: true,
        options: {
          where: { archivedAt: null },
          orderBy: { order: 'asc' },
          select: {
            id: true,
            content: true,
            order: true,
            isCorrect: true,
          },
        },
      },
    })
    .then((questions) => validateQuestionKey(questions))
    .catch((error) => {
      scoringKeyCache.delete(cacheKey);
      throw error;
    });

  scoringKeyCache.set(cacheKey, pending);
  return pending;
};

export const clearSpecialTopicScoringCache = (topicId?: string) => {
  if (!topicId) {
    scoringKeyCache.clear();
    return;
  }

  for (const key of scoringKeyCache.keys()) {
    if (key.startsWith(`${topicId}:`)) scoringKeyCache.delete(key);
  }
};

const toPublicQuestions = (questions: ScoringQuestion[]) =>
  questions.map((question) => ({
    id: question.id,
    content: question.content,
    points: question.points,
    order: question.order,
    options: question.options.map((option) => ({
      id: option.id,
      content: option.content,
      order: option.order,
    })),
  }));

const serializeAttemptResult = (attempt: AttemptResultRecord) => ({
  attempt: {
    id: attempt.id,
    topicId: attempt.topicId,
    participantId: attempt.participantId,
    status: attempt.status,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt,
  },
  topic: attempt.topic,
  score: attempt.score,
  maxScore: attempt.maxScore,
  timeTaken: attempt.timeTaken,
  correctCount: attempt.answers.filter((answer) => answer.isCorrect).length,
  incorrectCount: attempt.answers.filter((answer) => !answer.isCorrect).length,
  answers: attempt.answers,
});

const loadSubmittedResult = async (attemptId: string, participantId: string) => {
  const attempt = await prisma.specialTopicAttempt.findFirst({
    where: {
      id: attemptId,
      participantId,
      status: { in: ['SUBMITTED', 'EXPIRED'] },
    },
    include: resultInclude,
  });

  if (!attempt) {
    throw new AppError('SPECIAL_TOPIC_RESULT_NOT_FOUND', 'Chưa có kết quả cho lượt làm này.', 404);
  }

  return serializeAttemptResult(attempt);
};

export const getPublicTopics = async (now = new Date()) => {
  const topics = await prisma.specialTopic.findMany({
    where: {
      status: 'PUBLISHED',
      archivedAt: null,
      OR: [{ closesAt: null }, { closesAt: { gt: now } }],
    },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      status: true,
      version: true,
      allowRetake: true,
      timeLimitSeconds: true,
      opensAt: true,
      closesAt: true,
      closedAt: true,
      archivedAt: true,
      _count: { select: { questions: true } },
    },
  });

  return topics.map((topic) => ({
    id: topic.id,
    slug: topic.slug,
    title: topic.title,
    description: topic.description,
    allowRetake: topic.allowRetake,
    timeLimitSeconds: topic.timeLimitSeconds,
    opensAt: topic.opensAt,
    closesAt: topic.closesAt,
    questionCount: topic._count.questions,
    effectiveStatus: getEffectiveTopicStatus(topic, now),
  }));
};

export const getPublicTopic = async (slug: string, now = new Date()) => {
  const topic = await prisma.specialTopic.findFirst({
    where: {
      slug,
      archivedAt: null,
      status: { in: ['PUBLISHED', 'CLOSED'] },
    },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      status: true,
      version: true,
      allowRetake: true,
      timeLimitSeconds: true,
      opensAt: true,
      closesAt: true,
      closedAt: true,
      archivedAt: true,
      _count: { select: { questions: true } },
    },
  });

  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);

  return {
    id: topic.id,
    slug: topic.slug,
    title: topic.title,
    description: topic.description,
    allowRetake: topic.allowRetake,
    timeLimitSeconds: topic.timeLimitSeconds,
    opensAt: topic.opensAt,
    closesAt: topic.closesAt,
    questionCount: topic._count.questions,
    effectiveStatus: getEffectiveTopicStatus(topic, now),
  };
};

export const getActiveDepartments = async () =>
  prisma.department.findMany({
    where: { isActive: true },
    orderBy: [{ order: 'asc' }, { name: 'asc' }],
    select: { id: true, code: true, name: true, order: true },
  });

export const registerParticipant = async (
  slug: string,
  input: { fullName: string; departmentId: string; consentAccepted: true },
  now = new Date()
) => {
  const [topic, department] = await Promise.all([
    prisma.specialTopic.findFirst({
      where: { slug, archivedAt: null },
      select: {
        id: true,
        status: true,
        opensAt: true,
        closesAt: true,
        closedAt: true,
        archivedAt: true,
      },
    }),
    prisma.department.findFirst({
      where: { id: input.departmentId, isActive: true },
      select: { id: true, name: true },
    }),
  ]);

  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  assertTopicOpen(topic, now);
  if (!department)
    throw new AppError('DEPARTMENT_NOT_FOUND', 'Đơn vị không tồn tại hoặc đã ngừng sử dụng.', 404);

  const fullName = cleanDisplayName(input.fullName);
  const participantToken = randomBytes(32).toString('base64url');
  const participant = await prisma.specialTopicParticipant.create({
    data: {
      topicId: topic.id,
      departmentId: department.id,
      fullName,
      normalizedName: normalizeLookupText(fullName),
      departmentNameSnapshot: department.name,
      accessTokenHash: hashParticipantToken(participantToken),
      consentAcceptedAt: now,
    },
    select: {
      id: true,
      topicId: true,
      fullName: true,
      departmentId: true,
      departmentNameSnapshot: true,
      consentAcceptedAt: true,
      createdAt: true,
    },
  });

  return { participantToken, participant };
};

export const startAttempt = async (
  slug: string,
  participantId: string,
  participantTopicId: string,
  clientAttemptId: string,
  now = new Date()
) => {
  const topic = await prisma.specialTopic.findFirst({
    where: { slug, archivedAt: null },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      status: true,
      version: true,
      allowRetake: true,
      timeLimitSeconds: true,
      opensAt: true,
      closesAt: true,
      closedAt: true,
      archivedAt: true,
    },
  });

  if (!topic) throw new AppError('SPECIAL_TOPIC_NOT_FOUND', 'Không tìm thấy chuyên đề.', 404);
  if (topic.id !== participantTopicId) {
    throw new AppError(
      'SPECIAL_TOPIC_PARTICIPANT_MISMATCH',
      'Phiên tham gia không thuộc chuyên đề này.',
      403
    );
  }
  assertTopicOpen(topic, now);

  const existingAttempt = await prisma.specialTopicAttempt.findUnique({
    where: { clientAttemptId },
  });
  if (existingAttempt) {
    if (existingAttempt.participantId !== participantId || existingAttempt.topicId !== topic.id) {
      throw new AppError('CLIENT_ATTEMPT_ID_CONFLICT', 'Mã lượt làm đã được sử dụng.', 409);
    }
    const questions = await loadScoringKey(topic.id, topic.version);
    return { attempt: existingAttempt, topic, questions: toPublicQuestions(questions) };
  }

  if (!topic.allowRetake) {
    const priorAttemptCount = await prisma.specialTopicAttempt.count({
      where: { participantId, topicId: topic.id },
    });
    if (priorAttemptCount > 0) {
      throw new AppError('SPECIAL_TOPIC_RETAKE_DISABLED', 'Chuyên đề không cho phép làm lại.', 409);
    }
  }

  const questions = await loadScoringKey(topic.id, topic.version);
  const maxScore = questions.reduce((total, question) => total + question.points, 0);
  const attempt = await prisma.specialTopicAttempt.upsert({
    where: { clientAttemptId },
    update: {},
    create: {
      topicId: topic.id,
      participantId,
      clientAttemptId,
      topicVersion: topic.version,
      maxScore,
      startedAt: now,
    },
  });

  if (attempt.participantId !== participantId || attempt.topicId !== topic.id) {
    throw new AppError('CLIENT_ATTEMPT_ID_CONFLICT', 'Mã lượt làm đã được sử dụng.', 409);
  }

  return { attempt, topic, questions: toPublicQuestions(questions) };
};

const getAttemptDeadline = (attempt: {
  startedAt: Date;
  topic: { timeLimitSeconds: number | null; closesAt: Date | null; closedAt: Date | null };
}) => {
  const candidates: Date[] = [];
  if (attempt.topic.timeLimitSeconds) {
    candidates.push(new Date(attempt.startedAt.getTime() + attempt.topic.timeLimitSeconds * 1000));
  }
  if (attempt.topic.closesAt) candidates.push(attempt.topic.closesAt);
  if (attempt.topic.closedAt) candidates.push(attempt.topic.closedAt);
  if (candidates.length === 0) return null;
  return new Date(Math.min(...candidates.map((value) => value.getTime())));
};

export const submitAttempt = async (
  attemptId: string,
  participantId: string,
  input: { answers: Array<{ questionId: string; selectedOptionId: string }> },
  now = new Date()
) => {
  const attempt = await prisma.specialTopicAttempt.findFirst({
    where: { id: attemptId, participantId },
    include: {
      topic: {
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          allowRetake: true,
          status: true,
          version: true,
          timeLimitSeconds: true,
          closesAt: true,
          closedAt: true,
          archivedAt: true,
        },
      },
    },
  });

  if (!attempt)
    throw new AppError('SPECIAL_TOPIC_ATTEMPT_NOT_FOUND', 'Không tìm thấy lượt làm.', 404);
  if (attempt.status !== 'IN_PROGRESS') return loadSubmittedResult(attemptId, participantId);

  const questions = await loadScoringKey(attempt.topicId, attempt.topicVersion);
  const answerMap = new Map(
    input.answers.map((answer) => [answer.questionId, answer.selectedOptionId])
  );
  if (answerMap.size !== input.answers.length) {
    throw new AppError('DUPLICATE_QUESTION_ANSWER', 'Mỗi câu hỏi chỉ được gửi một đáp án.', 400);
  }

  const knownQuestionIds = new Set(questions.map((question) => question.id));
  if (input.answers.some((answer) => !knownQuestionIds.has(answer.questionId))) {
    throw new AppError(
      'INVALID_QUESTION_ANSWER',
      'Bài làm chứa câu hỏi không thuộc chuyên đề.',
      400
    );
  }

  const deadline = getAttemptDeadline(attempt);
  const expired =
    attempt.topic.status === 'CLOSED' ||
    attempt.topic.status === 'ARCHIVED' ||
    Boolean(attempt.topic.archivedAt) ||
    Boolean(deadline && now.getTime() >= deadline.getTime());

  if (!expired && answerMap.size !== questions.length) {
    throw new AppError('INCOMPLETE_ATTEMPT', 'Vui lòng trả lời đầy đủ trước khi nộp bài.', 400);
  }

  let score = 0;
  const answerRows = questions.map((question) => {
    const selectedOptionId = answerMap.get(question.id);
    const selectedOption =
      question.options.find((option) => option.id === selectedOptionId) || null;
    if (selectedOptionId && !selectedOption) {
      throw new AppError('INVALID_QUESTION_ANSWER', 'Đáp án không thuộc câu hỏi tương ứng.', 400);
    }

    const correctOption = question.options.find((option) => option.isCorrect)!;
    const isCorrect = Boolean(selectedOption && selectedOption.id === correctOption.id);
    const pointsAwarded = isCorrect ? question.points : 0;
    score += pointsAwarded;

    return {
      attemptId,
      questionId: question.id,
      selectedOptionId: selectedOption?.id || null,
      isCorrect,
      pointsAwarded,
      questionContent: question.content,
      selectedOptionContent: selectedOption?.content || null,
      correctOptionContent: correctOption.content,
      explanation: question.explanation,
    };
  });

  const elapsedSeconds = Math.max(
    0,
    Math.floor((now.getTime() - attempt.startedAt.getTime()) / 1000)
  );
  const allowedSeconds = deadline
    ? Math.max(0, Math.floor((deadline.getTime() - attempt.startedAt.getTime()) / 1000))
    : elapsedSeconds;
  const timeTaken = deadline ? Math.min(elapsedSeconds, allowedSeconds) : elapsedSeconds;
  const status: SpecialTopicAttemptStatus = expired ? 'EXPIRED' : 'SUBMITTED';
  const maxScore = questions.reduce((total, question) => total + question.points, 0);

  const saved = await prisma.$transaction(async (tx) => {
    const claimed = await tx.specialTopicAttempt.updateMany({
      where: { id: attemptId, participantId, status: 'IN_PROGRESS' },
      data: { score, maxScore, timeTaken, status, submittedAt: now },
    });

    if (claimed.count === 0) {
      const existing = await tx.specialTopicAttempt.findFirst({
        where: { id: attemptId, participantId },
        include: resultInclude,
      });
      if (!existing)
        throw new AppError('SPECIAL_TOPIC_ATTEMPT_NOT_FOUND', 'Không tìm thấy lượt làm.', 404);
      return existing;
    }

    await tx.specialTopicAnswer.createMany({ data: answerRows });
    const submitted = await tx.specialTopicAttempt.findFirst({
      where: { id: attemptId, participantId },
      include: resultInclude,
    });
    if (!submitted)
      throw new AppError('SPECIAL_TOPIC_ATTEMPT_NOT_FOUND', 'Không tìm thấy lượt làm.', 404);
    return submitted;
  });

  return serializeAttemptResult(saved);
};

export const getAttempt = async (attemptId: string, participantId: string) => {
  const attempt = await prisma.specialTopicAttempt.findFirst({
    where: { id: attemptId, participantId },
    include: {
      topic: {
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          version: true,
          allowRetake: true,
          timeLimitSeconds: true,
          opensAt: true,
          closesAt: true,
        },
      },
    },
  });

  if (!attempt)
    throw new AppError('SPECIAL_TOPIC_ATTEMPT_NOT_FOUND', 'Không tìm thấy lượt làm.', 404);
  if (attempt.status !== 'IN_PROGRESS') return loadSubmittedResult(attemptId, participantId);

  const questions = await loadScoringKey(attempt.topicId, attempt.topicVersion);
  return { attempt, topic: attempt.topic, questions: toPublicQuestions(questions) };
};

export const getResult = loadSubmittedResult;
