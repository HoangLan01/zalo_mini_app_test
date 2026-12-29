import type { AttemptResult, AttemptSession, ParticipantRegistration } from './types';

const PREFIX = 'tung-thien-special-topic';

const readJson = <T>(key: string): T | null => {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : null;
  } catch {
    return null;
  }
};

const safeSet = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // React state remains the fallback when browser storage is unavailable.
  }
};

const safeRemove = (key: string) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing else is required when browser storage is unavailable.
  }
};

const writeJson = (key: string, value: unknown) => safeSet(key, JSON.stringify(value));

const participantKey = (slug: string) => `${PREFIX}:participant:${slug}`;
const attemptTokenKey = (attemptId: string) => `${PREFIX}:attempt-token:${attemptId}`;
const attemptSessionKey = (attemptId: string) => `${PREFIX}:attempt-session:${attemptId}`;
const answerKey = (attemptId: string) => `${PREFIX}:answers:${attemptId}`;
const resultKey = (attemptId: string) => `${PREFIX}:result:${attemptId}`;
const pendingAttemptKey = (slug: string) => `${PREFIX}:pending-attempt:${slug}`;

export const getStoredParticipant = (slug: string) =>
  readJson<ParticipantRegistration>(participantKey(slug));
export const saveParticipant = (slug: string, value: ParticipantRegistration) =>
  writeJson(participantKey(slug), value);
export const clearParticipant = (slug: string) => safeRemove(participantKey(slug));

export const saveAttemptAccess = (
  attemptId: string,
  participantToken: string,
  session: AttemptSession
) => {
  safeSet(attemptTokenKey(attemptId), participantToken);
  writeJson(attemptSessionKey(attemptId), session);
};
export const getAttemptToken = (attemptId: string) =>
  localStorage.getItem(attemptTokenKey(attemptId));
export const getStoredAttemptSession = (attemptId: string) =>
  readJson<AttemptSession>(attemptSessionKey(attemptId));

export const getStoredAnswers = (attemptId: string) =>
  readJson<Record<string, string>>(answerKey(attemptId)) || {};
export const saveAnswers = (attemptId: string, answers: Record<string, string>) =>
  writeJson(answerKey(attemptId), answers);
export const clearAnswers = (attemptId: string) => safeRemove(answerKey(attemptId));

export const saveResult = (attemptId: string, result: AttemptResult) =>
  writeJson(resultKey(attemptId), result);
export const getStoredResult = (attemptId: string) => readJson<AttemptResult>(resultKey(attemptId));

export const getOrCreateClientAttemptId = (slug: string) => {
  const key = pendingAttemptKey(slug);
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const id = crypto.randomUUID();
  safeSet(key, id);
  return id;
};
export const clearPendingClientAttemptId = (slug: string) => safeRemove(pendingAttemptKey(slug));
