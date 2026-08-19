import React, { useEffect } from 'react';
import { Page, useNavigate } from 'zmp-ui';
import { useLocation } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';
import {
  AppButton,
  AppCard,
  AppShell,
  Badge,
  ErrorState,
  LoadingState,
  SectionHeader,
} from '@/components/ui';
import { useQuizStore } from '@/store/quizStore';

const QuizResultPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setId = location.state?.setId as string;
  const { result, leaderboard, isLoading, error, fetchResult, fetchLeaderboard } = useQuizStore();

  useEffect(() => {
    if (!setId) {
      navigate('/quiz', { replace: true });
      return;
    }
    fetchResult(setId);
    fetchLeaderboard(setId);
  }, [fetchLeaderboard, fetchResult, navigate, setId]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m} phút ${s} giây`;
  };

  if (isLoading || !result) {
    return (
      <Page className="quiz-page">
        <AppShell
          header={<PageHeader title="Kết quả" />}
          contentClassName="quiz-page__content quiz-page__content--loading"
        >
          {error ? (
            <ErrorState
              title="Không tải được kết quả"
              description={error}
              action={<AppButton onClick={() => navigate('/quiz')}>Quay lại</AppButton>}
            />
          ) : (
            <LoadingState label="Đang tải kết quả" rows={3} />
          )}
        </AppShell>
      </Page>
    );
  }

  const rank = leaderboard.findIndex((item) => item.id === result.id) + 1;
  const isPerfect = result.score === result.maxScore;

  return (
    <Page className="quiz-page">
      <AppShell header={<PageHeader title="Kết quả bài thi" />} contentClassName="quiz-result">
        <section className="quiz-result__summary" data-perfect={isPerfect || undefined}>
          <Badge tone={isPerfect ? 'success' : 'info'}>
            {isPerfect ? 'Hoàn thành xuất sắc' : 'Đã hoàn thành'}
          </Badge>
          <p>{result.quizSet.title}</p>
          <h1>
            <span>{result.score}</span>/{result.maxScore}
          </h1>
          <span className="quiz-result__score-label">Điểm số của bạn</span>

          <dl className="quiz-result__metrics">
            <div>
              <dt>Thời gian</dt>
              <dd>{formatTime(result.timeTaken)}</dd>
            </div>
            <div>
              <dt>Xếp hạng</dt>
              <dd>{rank > 0 ? `#${rank}` : 'Ngoài top'}</dd>
            </div>
          </dl>
        </section>

        {result.answers.length > 0 && (
          <section className="quiz-result__section" aria-labelledby="answer-review-title">
            <SectionHeader
              id="answer-review-title"
              title="Xem lại câu trả lời"
              description="Đáp án đúng và chưa đúng được ghi rõ bằng nhãn trạng thái."
            />
            <div className="quiz-answer-review">
              {result.answers.map((answer, index) => (
                <AppCard
                  key={answer.id}
                  className="quiz-answer-card"
                  data-correct={answer.isCorrect || undefined}
                >
                  <div className="quiz-answer-card__heading">
                    <span>Câu {index + 1}</span>
                    <Badge tone={answer.isCorrect ? 'success' : 'error'}>
                      {answer.isCorrect ? 'Đúng' : 'Chưa đúng'}
                    </Badge>
                  </div>
                  <h3>{answer.questionContent}</h3>
                  <dl>
                    <div>
                      <dt>Bạn chọn</dt>
                      <dd>{answer.selectedOptionContent || 'Chưa trả lời'}</dd>
                    </div>
                    {!answer.isCorrect && answer.correctOptionContent && (
                      <div>
                        <dt>Đáp án đúng</dt>
                        <dd>{answer.correctOptionContent}</dd>
                      </div>
                    )}
                  </dl>
                </AppCard>
              ))}
            </div>
          </section>
        )}

        <section className="quiz-result__section" aria-labelledby="leaderboard-title">
          <SectionHeader id="leaderboard-title" title="Bảng xếp hạng Top 10" />
          <AppCard className="quiz-leaderboard">
            {leaderboard.map((item, index) => {
              const isMe = item.id === result.id;
              return (
                <div
                  className="quiz-leaderboard__row"
                  data-current={isMe || undefined}
                  key={item.id}
                >
                  <span
                    className="quiz-leaderboard__rank"
                    data-place={index < 3 ? index + 1 : undefined}
                  >
                    {index + 1}
                  </span>
                  <span className="quiz-leaderboard__person">
                    <strong>{item.user.displayName}</strong>
                    <span>{formatTime(item.timeTaken)}</span>
                  </span>
                  {isMe && <Badge tone="primary">Bạn</Badge>}
                  <strong className="quiz-leaderboard__score">{item.score} điểm</strong>
                </div>
              );
            })}
          </AppCard>
        </section>

        <div className="quiz-result__action">
          <AppButton fullWidth onClick={() => navigate('/quiz')}>
            Về danh sách chủ đề
          </AppButton>
        </div>
      </AppShell>
    </Page>
  );
};

export default QuizResultPage;
