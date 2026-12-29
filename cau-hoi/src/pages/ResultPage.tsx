import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock3, Home, Printer, RotateCcw, XCircle } from 'lucide-react';
import { getResult } from '../api';
import { ErrorState, LoadingState } from '../components/States';
import { navigate } from '../router';
import { getAttemptToken, getStoredResult, saveResult } from '../storage';
import type { AttemptResult } from '../types';

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes ? `${minutes} phút ${rest} giây` : `${rest} giây`;
};

export default function ResultPage({ attemptId }: { attemptId: string }) {
  const participantToken = getAttemptToken(attemptId);
  const [result, setResult] = useState<AttemptResult | null>(() => getStoredResult(attemptId));
  const [loading, setLoading] = useState(!result);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!participantToken) return;
    setLoading(true);
    setError('');
    try {
      const data = await getResult(attemptId, participantToken);
      saveResult(attemptId, data);
      setResult(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Không thể tải kết quả.');
    } finally {
      setLoading(false);
    }
  }, [attemptId, participantToken]);

  useEffect(() => {
    if (!result && participantToken) void load();
  }, [load, participantToken, result]);

  if (!participantToken && !result) {
    return (
      <ErrorState
        title="Không tìm thấy kết quả"
        message="Kết quả chỉ hiển thị trên thiết bị đã tham gia."
        onRetry={() => navigate('/')}
      />
    );
  }
  if (loading) return <LoadingState label="Đang tải kết quả…" />;
  if (error && !result) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!result) return null;

  const percentage = result.maxScore ? Math.round((result.score / result.maxScore) * 100) : 0;

  return (
    <div className="result-layout">
      <section className="result-hero">
        <p className="eyebrow">Đã ghi nhận bài làm</p>
        <h1>{result.topic.title}</h1>
        <div className="score-circle" aria-label={`${result.score} trên ${result.maxScore} điểm`}>
          <strong>{result.score}</strong>
          <span>/{result.maxScore} điểm</span>
        </div>
        <div className="result-stats">
          <span>
            <CheckCircle2 size={20} aria-hidden="true" />
            <strong>{result.correctCount}</strong> câu đúng
          </span>
          <span>
            <XCircle size={20} aria-hidden="true" />
            <strong>{result.incorrectCount}</strong> câu chưa đúng
          </span>
          <span>
            <Clock3 size={20} aria-hidden="true" />
            <strong>{formatTime(result.timeTaken)}</strong>
          </span>
        </div>
        <p className="result-percentage">Hoàn thành {percentage}% tổng điểm</p>
      </section>

      <section className="result-answers" aria-labelledby="answer-review-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Chi tiết</p>
            <h2 id="answer-review-title">Toàn bộ bài làm</h2>
          </div>
          <span className="count-badge">{result.answers.length} câu</span>
        </div>
        {result.answers.map((answer, index) => (
          <article
            className={answer.isCorrect ? 'result-answer correct' : 'result-answer incorrect'}
            key={answer.id}
          >
            <div className="result-answer-heading">
              <span>Câu {index + 1}</span>
              <strong
                className={
                  answer.isCorrect ? 'result-label label-correct' : 'result-label label-incorrect'
                }
              >
                {answer.isCorrect ? (
                  <CheckCircle2 size={17} aria-hidden="true" />
                ) : (
                  <XCircle size={17} aria-hidden="true" />
                )}
                {answer.isCorrect ? 'Đúng' : 'Chưa đúng'}
              </strong>
            </div>
            <h3>{answer.questionContent}</h3>
            <dl className="answer-comparison">
              <div>
                <dt>Bạn đã chọn</dt>
                <dd>{answer.selectedOptionContent || 'Chưa trả lời'}</dd>
              </div>
              <div>
                <dt>Đáp án đúng</dt>
                <dd>{answer.correctOptionContent || 'Không có dữ liệu'}</dd>
              </div>
            </dl>
            {answer.explanation && (
              <div className="explanation">
                <strong>Lời giải</strong>
                <p>{answer.explanation}</p>
              </div>
            )}
          </article>
        ))}
      </section>

      <div className="result-actions">
        <button type="button" className="button button-secondary" onClick={() => navigate('/')}>
          <Home size={18} aria-hidden="true" /> Danh sách chuyên đề
        </button>
        {result.topic.allowRetake && (
          <button
            type="button"
            className="button button-primary"
            onClick={() => navigate(`/chuyen-de/${encodeURIComponent(result.topic.slug)}`)}
          >
            <RotateCcw size={18} aria-hidden="true" /> Làm lượt mới
          </button>
        )}
        <button type="button" className="button button-ghost" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" /> In/lưu kết quả
        </button>
      </div>
    </div>
  );
}
