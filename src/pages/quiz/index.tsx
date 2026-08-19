import React, { useEffect, useState } from 'react';
import { Page, useNavigate } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import {
  AppButton,
  AppCard,
  AppShell,
  Badge,
  EmptyState,
  ErrorState,
  InteractiveCard,
  LoadingState,
} from '@/components/ui';
import { QuizTopic, useQuizStore } from '@/store/quizStore';

const ChevronIcon = () => (
  <svg className="quiz-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="m9 6 6 6-6 6" />
  </svg>
);

const TopicIcon = () => (
  <svg className="quiz-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" />
    <path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5v-16Z" />
  </svg>
);

const QuizIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedTopic, setSelectedTopic] = useState<QuizTopic | null>(null);
  const { topics, sets, isLoading, error, fetchTopics, fetchSetsByTopic } = useQuizStore();

  useEffect(() => {
    fetchTopics();
  }, [fetchTopics]);

  const handleSelectTopic = async (topic: QuizTopic) => {
    setSelectedTopic(topic);
    await fetchSetsByTopic(topic.id);
  };

  return (
    <Page className="quiz-page">
      <AppShell
        header={<PageHeader title={selectedTopic ? selectedTopic.title : 'Kiến thức CĐS'} />}
        contentClassName="quiz-page__content"
      >
        <section className="quiz-intro" aria-labelledby="quiz-intro-title">
          <Badge tone="info">Kiến thức số</Badge>
          <h1 id="quiz-intro-title">Đánh giá năng lực số</h1>
          <p>Chọn chủ đề, tham gia trắc nghiệm và theo dõi xếp hạng theo từng bộ câu hỏi.</p>
        </section>

        {selectedTopic && (
          <AppButton
            variant="ghost"
            className="quiz-back-to-topics"
            onClick={() => setSelectedTopic(null)}
            leadingIcon={
              <svg className="quiz-icon" viewBox="0 0 24 24">
                <path d="M19 12H5m6-6-6 6 6 6" />
              </svg>
            }
          >
            Tất cả chủ đề
          </AppButton>
        )}

        {isLoading && <LoadingState label="Đang tải nội dung trắc nghiệm" rows={3} />}
        {error && !isLoading && <ErrorState title="Không tải được nội dung" description={error} />}

        {!isLoading && !error && !selectedTopic && (
          <div className="quiz-topic-list" aria-label="Danh sách chủ đề">
            {topics.map((topic) => (
              <InteractiveCard
                key={topic.id}
                title={topic.title}
                description={topic.description}
                icon={<TopicIcon />}
                trailing={
                  <span className="quiz-topic-list__trailing">
                    <Badge>{topic._count?.sets || 0} bộ câu hỏi</Badge>
                    <ChevronIcon />
                  </span>
                }
                onClick={() => handleSelectTopic(topic)}
              />
            ))}
            {topics.length === 0 && (
              <EmptyState
                title="Chưa có chủ đề"
                description="Hiện chưa có chủ đề nào được xuất bản."
              />
            )}
          </div>
        )}

        {!isLoading && !error && selectedTopic && (
          <div className="quiz-set-list" aria-label={`Bộ câu hỏi thuộc ${selectedTopic.title}`}>
            {sets.map((quiz) => {
              const attempt = quiz.attempt;
              const isClosed = quiz.status === 'CLOSED';
              const completed = Boolean(attempt && attempt.status !== 'IN_PROGRESS');

              return (
                <AppCard
                  key={quiz.id}
                  className="quiz-set-card"
                  data-status={completed ? 'completed' : isClosed ? 'closed' : 'available'}
                >
                  <div className="quiz-set-card__heading">
                    <h2>{quiz.title}</h2>
                    <Badge tone={completed ? 'success' : isClosed ? 'neutral' : 'primary'}>
                      {completed ? 'Đã hoàn thành' : isClosed ? 'Đã đóng' : 'Đang mở'}
                    </Badge>
                  </div>
                  {quiz.description && (
                    <p className="quiz-set-card__description">{quiz.description}</p>
                  )}

                  <dl className="quiz-set-card__metadata">
                    <div>
                      <dt>Thời gian</dt>
                      <dd>{Math.round(quiz.timeLimit / 60)} phút</dd>
                    </div>
                    <div>
                      <dt>Số câu</dt>
                      <dd>{quiz.questionCount || 0} câu</dd>
                    </div>
                    {attempt && (
                      <div>
                        <dt>Điểm</dt>
                        <dd>
                          {attempt.score}/{attempt.maxScore}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {completed ? (
                    <AppButton
                      fullWidth
                      variant="secondary"
                      onClick={() => navigate('/quiz-result', { state: { setId: quiz.id } })}
                    >
                      Xem kết quả và xếp hạng
                    </AppButton>
                  ) : isClosed ? (
                    <AppButton fullWidth disabled>
                      Đã đóng
                    </AppButton>
                  ) : (
                    <AppButton
                      fullWidth
                      onClick={() => navigate('/quiz-take', { state: { setId: quiz.id } })}
                    >
                      Bắt đầu làm bài
                    </AppButton>
                  )}
                </AppCard>
              );
            })}
            {sets.length === 0 && (
              <EmptyState
                title="Chưa có bộ câu hỏi"
                description="Chủ đề này chưa có bộ câu hỏi đang mở."
              />
            )}
          </div>
        )}
      </AppShell>
    </Page>
  );
};

export default QuizIndexPage;
