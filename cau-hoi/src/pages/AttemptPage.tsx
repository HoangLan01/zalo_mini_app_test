import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  ListChecks,
  Send,
} from 'lucide-react';
import { ApiError, getAttempt, submitAttemptWithRetry } from '../api';
import { ErrorState, LoadingState } from '../components/States';
import { navigate } from '../router';
import {
  clearAnswers,
  getAttemptToken,
  getStoredAnswers,
  getStoredAttemptSession,
  saveAnswers,
  saveAttemptAccess,
  saveResult,
} from '../storage';
import type { AttemptAnswerInput, AttemptSession } from '../types';
import { isAttemptResult } from '../types';

const getDeadline = (session: AttemptSession) => {
  const candidates: number[] = [];
  if (session.topic.timeLimitSeconds) {
    candidates.push(
      new Date(session.attempt.startedAt).getTime() + session.topic.timeLimitSeconds * 1000
    );
  }
  if (session.topic.closesAt) candidates.push(new Date(session.topic.closesAt).getTime());
  return candidates.length ? Math.min(...candidates) : null;
};

const formatRemaining = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

export default function AttemptPage({ attemptId }: { attemptId: string }) {
  const participantToken = getAttemptToken(attemptId);
  const [session, setSession] = useState<AttemptSession | null>(() =>
    getStoredAttemptSession(attemptId)
  );
  const [answers, setAnswers] = useState<Record<string, string>>(() => getStoredAnswers(attemptId));
  const [questionIndex, setQuestionIndex] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [loading, setLoading] = useState(!session);
  const [submitting, setSubmitting] = useState(false);
  const [retryNumber, setRetryNumber] = useState(0);
  const [error, setError] = useState('');
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [timerReady, setTimerReady] = useState(false);
  const autoSubmitStarted = useRef(false);
  const errorRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    if (!participantToken) return;
    setLoading(true);
    setError('');
    try {
      const data = await getAttempt(attemptId, participantToken);
      if (isAttemptResult(data)) {
        saveResult(attemptId, data);
        navigate(`/ket-qua/${attemptId}`, true);
        return;
      }
      saveAttemptAccess(attemptId, participantToken, data);
      setSession(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Không thể khôi phục lượt làm.');
    } finally {
      setLoading(false);
    }
  }, [attemptId, participantToken]);

  useEffect(() => {
    if (!session && participantToken) void load();
  }, [load, participantToken, session]);

  useEffect(() => {
    if (!session) return;
    const deadline = getDeadline(session);
    if (!deadline) {
      setTimerReady(true);
      return;
    }
    const update = () =>
      setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    update();
    setTimerReady(true);
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (
      !timerReady ||
      !session ||
      !participantToken ||
      submitting ||
      remainingSeconds > 0 ||
      !getDeadline(session)
    ) {
      return;
    }
    if (autoSubmitStarted.current) return;
    autoSubmitStarted.current = true;
    const timer = window.setTimeout(() => void submitAnswers(true), 1200);
    return () => window.clearTimeout(timer);
  }, [participantToken, remainingSeconds, session, submitting, timerReady]);

  useEffect(() => {
    if (!session || submitting) return;
    const warnBeforeLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warnBeforeLeave);
    return () => window.removeEventListener('beforeunload', warnBeforeLeave);
  }, [session, submitting]);

  const answeredCount = Object.keys(answers).length;
  const unansweredQuestions = useMemo(
    () => session?.questions.filter((question) => !answers[question.id]) || [],
    [answers, session]
  );

  const selectAnswer = (questionId: string, optionId: string) => {
    const next = { ...answers, [questionId]: optionId };
    setAnswers(next);
    saveAnswers(attemptId, next);
  };

  const submitAnswers = async (automatic = false) => {
    if (!session || !participantToken || submitting) return;
    if (!automatic && unansweredQuestions.length > 0) {
      setError(`Bạn còn ${unansweredQuestions.length} câu chưa trả lời.`);
      setReviewing(true);
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setSubmitting(true);
    setRetryNumber(0);
    setError('');
    const payload: AttemptAnswerInput[] = session.questions
      .filter((question) => answers[question.id])
      .map((question) => ({ questionId: question.id, selectedOptionId: answers[question.id] }));
    try {
      const result = await submitAttemptWithRetry(
        attemptId,
        participantToken,
        payload,
        setRetryNumber
      );
      clearAnswers(attemptId);
      saveResult(attemptId, result);
      navigate(`/ket-qua/${attemptId}`, true);
    } catch (submitError) {
      const message =
        submitError instanceof ApiError && submitError.code === 'INCOMPLETE_ATTEMPT' && automatic
          ? 'Đồng hồ máy chủ chưa kết thúc. Bài làm vẫn được giữ; vui lòng thử gửi lại sau ít giây.'
          : submitError instanceof Error
            ? submitError.message
            : 'Không thể gửi bài. Bài làm vẫn được giữ trên thiết bị.';
      setError(message);
      requestAnimationFrame(() => errorRef.current?.focus());
      autoSubmitStarted.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  if (!participantToken) {
    return (
      <ErrorState
        title="Không tìm thấy phiên làm bài"
        message="Hãy mở lại chuyên đề và đăng ký trước khi tham gia."
        onRetry={() => navigate('/')}
      />
    );
  }
  if (loading) return <LoadingState label="Đang khôi phục bài làm…" />;
  if (error && !session) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!session) return null;

  const question = session.questions[questionIndex];
  const progress = Math.round((answeredCount / session.questions.length) * 100);

  return (
    <div className="attempt-layout">
      <header className="attempt-header">
        <div>
          <p className="eyebrow">{session.topic.title}</p>
          <h1>
            {reviewing
              ? 'Kiểm tra trước khi nộp'
              : `Câu ${questionIndex + 1}/${session.questions.length}`}
          </h1>
        </div>
        {getDeadline(session) && (
          <div
            className={remainingSeconds <= 60 ? 'timer timer-warning' : 'timer'}
            role="timer"
            aria-live="polite"
          >
            <Clock3 size={20} aria-hidden="true" />
            <span>
              <small>Thời gian còn lại</small>
              <strong>{formatRemaining(remainingSeconds)}</strong>
            </span>
          </div>
        )}
      </header>

      <div
        className="progress-block"
        aria-label={`Đã trả lời ${answeredCount} trên ${session.questions.length} câu`}
      >
        <div>
          <span>Tiến độ</span>
          <strong>
            {answeredCount}/{session.questions.length} câu
          </strong>
        </div>
        <div className="progress-track" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>

      {error && (
        <div className="inline-error attempt-error" ref={errorRef} tabIndex={-1} role="alert">
          <AlertTriangle size={20} aria-hidden="true" /> {error}
          {submitting === false && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => void submitAnswers(remainingSeconds === 0)}
            >
              Thử gửi lại
            </button>
          )}
        </div>
      )}

      {reviewing ? (
        <section className="review-card">
          <div className="review-summary">
            <ListChecks size={30} aria-hidden="true" />
            <div>
              <strong>
                Đã trả lời {answeredCount}/{session.questions.length} câu
              </strong>
              <p>
                {unansweredQuestions.length
                  ? `Còn ${unansweredQuestions.length} câu chưa trả lời.`
                  : 'Bài làm đã đầy đủ và sẵn sàng gửi.'}
              </p>
            </div>
          </div>
          <div className="question-jump-grid" aria-label="Danh sách câu hỏi">
            {session.questions.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={answers[item.id] ? 'question-jump answered' : 'question-jump unanswered'}
                aria-label={`Câu ${index + 1}: ${answers[item.id] ? 'đã trả lời' : 'chưa trả lời'}`}
                onClick={() => {
                  setQuestionIndex(index);
                  setReviewing(false);
                }}
              >
                {index + 1}
                {answers[item.id] && <Check size={14} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className="attempt-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setReviewing(false)}
            >
              <ArrowLeft size={18} aria-hidden="true" /> Quay lại câu hỏi
            </button>
            <button
              type="button"
              className="button button-primary"
              disabled={submitting}
              onClick={() => void submitAnswers(false)}
            >
              <Send size={18} aria-hidden="true" />
              {submitting
                ? retryNumber
                  ? `Đang thử lại lần ${retryNumber}…`
                  : 'Đang ghi nhận bài làm…'
                : 'Gửi bài'}
            </button>
          </div>
        </section>
      ) : (
        <section className="question-card" aria-labelledby={`question-${question.id}`}>
          <div className="question-number">
            Câu {questionIndex + 1} · {question.points} điểm
          </div>
          <h2 id={`question-${question.id}`}>{question.content}</h2>
          <div className="answer-list" role="group" aria-label={`Đáp án câu ${questionIndex + 1}`}>
            {question.options.map((option, optionIndex) => {
              const selected = answers[question.id] === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={selected ? 'answer-option selected' : 'answer-option'}
                  aria-pressed={selected}
                  onClick={() => selectAnswer(question.id, option.id)}
                >
                  <span className="answer-letter">{String.fromCharCode(65 + optionIndex)}</span>
                  <span>{option.content}</span>
                  {selected && (
                    <strong>
                      <Check size={17} aria-hidden="true" /> Đã chọn
                    </strong>
                  )}
                </button>
              );
            })}
          </div>
          <div className="attempt-actions sticky-actions">
            <button
              type="button"
              className="button button-secondary"
              disabled={questionIndex === 0}
              onClick={() => setQuestionIndex((index) => Math.max(0, index - 1))}
            >
              <ArrowLeft size={18} aria-hidden="true" /> Câu trước
            </button>
            {questionIndex < session.questions.length - 1 ? (
              <button
                type="button"
                className="button button-primary"
                onClick={() => setQuestionIndex((index) => index + 1)}
              >
                Câu tiếp <ArrowRight size={18} aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                className="button button-primary"
                onClick={() => setReviewing(true)}
              >
                Kiểm tra bài <ListChecks size={18} aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
