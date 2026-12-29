import '../setup';
import request from 'supertest';
import app from '../../app';
import { prismaMock } from '../setup';
import { hashParticipantToken } from '../../services/specialTopic.service';

const participantToken = 'special-topic-participant-token';
const participant = { id: 'participant-1', topicId: 'topic-1' };

describe('special-topic public routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns public topics without Zalo authentication', async () => {
    prismaMock.specialTopic.findMany.mockResolvedValue([
      {
        id: 'topic-1',
        slug: 'chuyen-de-1',
        title: 'Chuyên đề 1',
        description: null,
        status: 'PUBLISHED',
        version: 1,
        allowRetake: true,
        timeLimitSeconds: null,
        opensAt: null,
        closesAt: null,
        closedAt: null,
        archivedAt: null,
        _count: { questions: 2 },
      },
    ] as any);

    const response = await request(app).get('/api/special-topics');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data[0]).toEqual(
      expect.objectContaining({
        slug: 'chuyen-de-1',
        effectiveStatus: 'OPEN',
        questionCount: 2,
      })
    );
  });

  it('rejects participant registration without explicit consent', async () => {
    const response = await request(app).post('/api/special-topics/chuyen-de-1/participants').send({
      fullName: 'Nguyễn Văn A',
      departmentId: '11111111-1111-4111-8111-111111111111',
      consentAccepted: false,
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(prismaMock.specialTopicParticipant.create).not.toHaveBeenCalled();
  });

  it('requires an opaque participant token to start an attempt', async () => {
    const response = await request(app)
      .post('/api/special-topics/chuyen-de-1/attempts')
      .send({ clientAttemptId: '11111111-1111-4111-8111-111111111111' });

    expect(response.status).toBe(401);
    expect(response.body.error.code).toBe('SPECIAL_TOPIC_UNAUTHORIZED');
  });

  it('looks up participant access by token hash rather than a Zalo user', async () => {
    prismaMock.specialTopicParticipant.findUnique.mockResolvedValue(participant as any);
    prismaMock.specialTopic.findFirst.mockResolvedValue({
      id: 'topic-1',
      slug: 'chuyen-de-1',
      title: 'Chuyên đề 1',
      description: null,
      status: 'PUBLISHED',
      version: 1,
      allowRetake: true,
      timeLimitSeconds: null,
      opensAt: null,
      closesAt: null,
      closedAt: null,
      archivedAt: null,
    } as any);
    prismaMock.specialTopicAttempt.findUnique.mockResolvedValue(null);
    prismaMock.specialTopicQuestion.findMany.mockResolvedValue([
      {
        id: 'question-1',
        content: 'Câu hỏi?',
        points: 1,
        order: 0,
        explanation: null,
        options: [
          { id: 'option-1', content: 'A', order: 0, isCorrect: true },
          { id: 'option-2', content: 'B', order: 1, isCorrect: false },
        ],
      },
    ] as any);
    prismaMock.specialTopicAttempt.upsert.mockResolvedValue({
      id: 'attempt-1',
      topicId: 'topic-1',
      participantId: 'participant-1',
      clientAttemptId: '11111111-1111-4111-8111-111111111111',
      topicVersion: 1,
      status: 'IN_PROGRESS',
      score: 0,
      maxScore: 1,
      timeTaken: 0,
      startedAt: new Date(),
      submittedAt: null,
    } as any);

    const response = await request(app)
      .post('/api/special-topics/chuyen-de-1/attempts')
      .set('Authorization', `Bearer ${participantToken}`)
      .send({ clientAttemptId: '11111111-1111-4111-8111-111111111111' });

    expect(response.status).toBe(201);
    expect(response.body.data.questions[0].options[0]).not.toHaveProperty('isCorrect');
    expect(prismaMock.specialTopicParticipant.findUnique).toHaveBeenCalledWith({
      where: { accessTokenHash: hashParticipantToken(participantToken) },
      select: { id: true, topicId: true },
    });
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
  });
});
