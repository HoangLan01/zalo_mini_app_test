export type EffectiveTopicStatus = 'UPCOMING' | 'OPEN' | 'ENDED';

export type TopicSummary = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  allowRetake: boolean;
  timeLimitSeconds?: number | null;
  opensAt?: string | null;
  closesAt?: string | null;
  questionCount: number;
  effectiveStatus: EffectiveTopicStatus;
};

export type TopicDetail = TopicSummary;

export type Department = {
  id: string;
  code?: string | null;
  name: string;
  order: number;
};

export type Participant = {
  id: string;
  topicId: string;
  fullName: string;
  departmentId: string;
  departmentNameSnapshot: string;
  consentAcceptedAt: string;
  createdAt: string;
};

export type ParticipantRegistration = {
  participantToken: string;
  participant: Participant;
};

export type QuestionOption = {
  id: string;
  content: string;
  order: number;
};

export type PublicQuestion = {
  id: string;
  content: string;
  points: number;
  order: number;
  options: QuestionOption[];
};

export type Attempt = {
  id: string;
  topicId: string;
  participantId: string;
  clientAttemptId: string;
  topicVersion: number;
  score: number;
  maxScore: number;
  timeTaken: number;
  status: 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED';
  startedAt: string;
  submittedAt?: string | null;
};

export type AttemptTopic = {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  allowRetake: boolean;
  timeLimitSeconds?: number | null;
  opensAt?: string | null;
  closesAt?: string | null;
};

export type AttemptSession = {
  attempt: Attempt;
  topic: AttemptTopic;
  questions: PublicQuestion[];
};

export type AttemptAnswerInput = {
  questionId: string;
  selectedOptionId: string;
};

export type DetailedAnswer = {
  id: string;
  questionId: string;
  selectedOptionId?: string | null;
  isCorrect: boolean;
  pointsAwarded: number;
  questionContent: string;
  selectedOptionContent?: string | null;
  correctOptionContent?: string | null;
  explanation?: string | null;
};

export type AttemptResult = {
  attempt: Pick<
    Attempt,
    'id' | 'topicId' | 'participantId' | 'status' | 'startedAt' | 'submittedAt'
  >;
  topic: Pick<AttemptTopic, 'id' | 'slug' | 'title' | 'description' | 'allowRetake'>;
  score: number;
  maxScore: number;
  timeTaken: number;
  correctCount: number;
  incorrectCount: number;
  answers: DetailedAnswer[];
};

export const isAttemptResult = (value: AttemptSession | AttemptResult): value is AttemptResult =>
  'answers' in value && 'score' in value;
