import type {
  AttemptAnswerInput,
  AttemptResult,
  AttemptSession,
  Department,
  ParticipantRegistration,
  TopicDetail,
  TopicSummary,
} from './types';

type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string; details?: unknown } };

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
export const API_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/+$/, '')
  : import.meta.env.DEV
    ? `${window.location.protocol}//${window.location.hostname}:3001`
    : '';

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(message: string, status = 0, code = 'NETWORK_ERROR', details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get retryable() {
    return this.status === 0 || this.status >= 500;
  }
}

const request = async <T>(
  path: string,
  options: RequestInit = {},
  participantToken?: string
): Promise<T> => {
  if (!API_URL) throw new ApiError('VITE_API_URL chưa được cấu hình.', 500, 'API_URL_MISSING');
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(participantToken ? { Authorization: `Bearer ${participantToken}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError('Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.');
  }

  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null;
  if (!response.ok || !json?.success) {
    const error = json && !json.success ? json.error : undefined;
    throw new ApiError(
      error?.message || 'Máy chủ không thể xử lý yêu cầu. Vui lòng thử lại.',
      response.status,
      error?.code || `HTTP_${response.status}`,
      error?.details
    );
  }
  return json.data;
};

export const getTopics = () => request<TopicSummary[]>('/api/special-topics');
export const getTopic = (slug: string) =>
  request<TopicDetail>(`/api/special-topics/${encodeURIComponent(slug)}`);
export const getDepartments = () => request<Department[]>('/api/special-topics/departments');
export const registerParticipant = (
  slug: string,
  input: { fullName: string; departmentId: string; consentAccepted: true }
) =>
  request<ParticipantRegistration>(`/api/special-topics/${encodeURIComponent(slug)}/participants`, {
    method: 'POST',
    body: JSON.stringify(input),
  });
export const startAttempt = (slug: string, participantToken: string, clientAttemptId: string) =>
  request<AttemptSession>(
    `/api/special-topics/${encodeURIComponent(slug)}/attempts`,
    { method: 'POST', body: JSON.stringify({ clientAttemptId }) },
    participantToken
  );
export const getAttempt = (attemptId: string, participantToken: string) =>
  request<AttemptSession | AttemptResult>(
    `/api/special-topics/attempts/${encodeURIComponent(attemptId)}`,
    {},
    participantToken
  );
export const getResult = (attemptId: string, participantToken: string) =>
  request<AttemptResult>(
    `/api/special-topics/attempts/${encodeURIComponent(attemptId)}/result`,
    {},
    participantToken
  );
export const submitAttempt = (
  attemptId: string,
  participantToken: string,
  answers: AttemptAnswerInput[]
) =>
  request<AttemptResult>(
    `/api/special-topics/attempts/${encodeURIComponent(attemptId)}/submit`,
    { method: 'POST', body: JSON.stringify({ answers }) },
    participantToken
  );

const retryDelays = [500, 1000, 2000];
const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export const submitAttemptWithRetry = async (
  attemptId: string,
  participantToken: string,
  answers: AttemptAnswerInput[],
  onRetry?: (retryNumber: number) => void,
  submit: typeof submitAttempt = submitAttempt,
  sleep: (milliseconds: number) => Promise<unknown> = wait
) => {
  for (let requestNumber = 0; requestNumber <= retryDelays.length; requestNumber += 1) {
    try {
      return await submit(attemptId, participantToken, answers);
    } catch (error) {
      const apiError = error instanceof ApiError ? error : new ApiError('Không thể gửi bài.');
      if (!apiError.retryable || requestNumber === retryDelays.length) throw apiError;
      onRetry?.(requestNumber + 1);
      await sleep(retryDelays[requestNumber]);
    }
  }
  throw new ApiError('Không thể gửi bài.');
};
