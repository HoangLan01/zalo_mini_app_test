import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Page, useNavigate, useSnackbar } from 'zmp-ui';
import { useLocation } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';
import { AppButton, AppCard, AppShell, Badge, LoadingState, Modal } from '@/components/ui';
import { useQuizStore } from '@/store/quizStore';

const QuizTakePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { openSnackbar } = useSnackbar();
  const setId = location.state?.setId as string;
  const { currentSet, currentAttempt, fetchSet, startAttempt, submitAttempt } = useQuizStore();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const timeLeftRef = useRef(0);
  const deadlineRef = useRef(0);
  const isAutoSubmittingRef = useRef(false);
  const openSnackbarRef = useRef(openSnackbar);

  // zmp-ui returns a new snackbar callback on every render. Keep its latest
  // value in a ref so it does not retrigger the quiz-initialization effect.
  useEffect(() => {
    openSnackbarRef.current = openSnackbar;
  }, [openSnackbar]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmit = useCallback(
    async (autoSubmit = false) => {
      if (!currentSet || !attemptId || isSubmitting) return;
      setIsSubmitting(true);
      clearInterval(timerRef.current);

      try {
        const timeTaken = Math.max(0, currentSet.timeLimit - timeLeftRef.current);
        await submitAttempt(attemptId, {
          timeTaken,
          expired: autoSubmit,
          answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({
            questionId,
            selectedOptionId,
          })),
        });

        if (autoSubmit) {
          openSnackbarRef.current({ text: 'Đã hết thời gian làm bài!', type: 'warning' });
        }

        navigate('/quiz-result', { state: { setId: currentSet.id }, replace: true });
      } catch (error: any) {
        openSnackbarRef.current({ text: error.message, type: 'error' });
        setIsSubmitting(false);
      }
    },
    [answers, currentSet, isSubmitting, navigate, submitAttempt]
  );

  useEffect(() => {
    let mounted = true;
    setAttemptId(null);

    const init = async () => {
      try {
        const set = await fetchSet(setId);
        if (!mounted) return;

        if (set.attempt && set.attempt.status !== 'IN_PROGRESS') {
          navigate('/quiz-result', { state: { setId: set.id }, replace: true });
          return;
        }

        const attempt = set.attempt || (await startAttempt(set.id));
        setAttemptId(attempt.id);
        deadlineRef.current = new Date(attempt.startedAt).getTime() + set.timeLimit * 1000;
        const remainingSeconds = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
        timeLeftRef.current = remainingSeconds;
        setTimeLeft(remainingSeconds);
      } catch (error: any) {
        openSnackbarRef.current({
          text: error.message || 'Không tìm thấy bộ câu hỏi',
          type: 'error',
        });
        navigate('/quiz');
      }
    };

    init();
    return () => {
      mounted = false;
      clearInterval(timerRef.current);
    };
  }, [fetchSet, navigate, setId, startAttempt]);

  useEffect(() => {
    if (!currentSet || !attemptId) return;

    const updateTimer = () => {
      const next = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      timeLeftRef.current = next;
      setTimeLeft(next);

      if (next <= 0) {
        clearInterval(timerRef.current);
        if (!isAutoSubmittingRef.current) {
          isAutoSubmittingRef.current = true;
          void handleSubmit(true);
        }
      }
    };

    updateTimer();
    timerRef.current = setInterval(updateTimer, 1000);

    return () => clearInterval(timerRef.current);
  }, [attemptId, currentSet, handleSubmit]);

  if (!currentSet || !currentSet.questions?.length || !currentAttempt) {
    return (
      <Page className="quiz-page">
        <AppShell
          header={<PageHeader title="Làm bài" />}
          reserveBottomNav={false}
          contentClassName="quiz-page__content quiz-page__content--loading"
        >
          <LoadingState label="Đang tải bài trắc nghiệm" rows={2} />
        </AppShell>
      </Page>
    );
  }

  const questions = currentSet.questions ?? [];
  const currentQuestion = questions[currentQuestionIndex];
  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else {
      setShowSubmitModal(true);
    }
  };

  return (
    <Page className="quiz-page">
      <AppShell
        header={<PageHeader title={currentSet.title} />}
        reserveBottomNav={false}
        contentClassName="quiz-take"
        footer={
          <footer className="quiz-take__actions">
            <AppButton
              variant="secondary"
              disabled={currentQuestionIndex === 0 || isSubmitting}
              onClick={() => setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))}
            >
              Quay lại
            </AppButton>
            <AppButton disabled={isSubmitting} onClick={handleNext}>
              {currentQuestionIndex === questions.length - 1 ? 'Nộp bài' : 'Câu tiếp theo'}
            </AppButton>
          </footer>
        }
      >
        <section className="quiz-progress" aria-label="Tiến độ làm bài">
          <div className="quiz-progress__summary">
            <Badge tone="primary">
              Câu {currentQuestionIndex + 1}/{questions.length}
            </Badge>
            <span
              className="quiz-timer"
              data-urgent={timeLeft < 60 || undefined}
              role="timer"
              aria-label={`Thời gian còn lại ${formatTime(timeLeft)}`}
            >
              <svg className="quiz-icon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2M9 2h6" />
              </svg>
              {formatTime(timeLeft)}
            </span>
          </div>
          <div
            className="quiz-progress__track"
            role="progressbar"
            aria-label="Tiến độ câu hỏi"
            aria-valuemin={1}
            aria-valuemax={questions.length}
            aria-valuenow={currentQuestionIndex + 1}
          >
            <span style={{ width: `${progressPercent}%` }} />
          </div>
        </section>

        <AppCard className="quiz-question-card">
          <p className="quiz-question-card__eyebrow">Chọn một đáp án</p>
          <h1>{currentQuestion.content}</h1>
          <div className="quiz-option-list" role="group" aria-label="Các phương án trả lời">
            {currentQuestion.options.map((option, index) => {
              const isSelected = answers[currentQuestion.id] === option.id;
              const alphabet = String.fromCharCode(65 + index);

              return (
                <button
                  key={option.id}
                  type="button"
                  className="quiz-option"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: option.id }))
                  }
                >
                  <span className="quiz-option__marker" aria-hidden="true">
                    {isSelected ? '✓' : alphabet}
                  </span>
                  <span className="quiz-option__copy">{option.content}</span>
                  {isSelected && <span className="quiz-option__state">Đã chọn</span>}
                </button>
              );
            })}
          </div>
        </AppCard>

        <Modal
          open={showSubmitModal}
          title="Xác nhận nộp bài"
          onClose={() => setShowSubmitModal(false)}
          footer={
            <>
              <AppButton variant="secondary" onClick={() => setShowSubmitModal(false)}>
                Kiểm tra lại
              </AppButton>
              <AppButton
                loading={isSubmitting}
                loadingLabel="Đang nộp bài"
                onClick={() => handleSubmit(false)}
              >
                Nộp ngay
              </AppButton>
            </>
          }
        >
          Bạn đã trả lời {Object.keys(answers).length}/{questions.length} câu hỏi. Bạn có chắc chắn
          muốn nộp bài?
        </Modal>
      </AppShell>
    </Page>
  );
};

export default QuizTakePage;
