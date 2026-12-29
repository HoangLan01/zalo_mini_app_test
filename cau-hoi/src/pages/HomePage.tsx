import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CalendarClock, CheckCircle2, Clock3, FileQuestion } from 'lucide-react';
import { getTopics } from '../api';
import { ErrorState, LoadingState } from '../components/States';
import { navigate } from '../router';
import type { TopicSummary } from '../types';

const formatDateTime = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(
        new Date(value)
      )
    : null;

export default function HomePage() {
  const [topics, setTopics] = useState<TopicSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setTopics(await getTopics());
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Không thể tải danh sách chuyên đề.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <section className="hero-section">
        <div>
          <p className="eyebrow">Kiến thức · Tương tác · Minh bạch</p>
          <h1>Câu hỏi chuyên đề</h1>
          <p>
            Chọn chuyên đề đang mở, điền đầy đủ họ tên và đơn vị trước khi bắt đầu. Kết quả và toàn
            bộ bài làm sẽ hiển thị ngay sau khi gửi thành công.
          </p>
        </div>
        <div className="hero-points" aria-label="Thông tin chính">
          <span>
            <CheckCircle2 size={20} aria-hidden="true" /> Nộp bài một lần, có tự động thử lại
          </span>
          <span>
            <Clock3 size={20} aria-hidden="true" /> Thời gian được kiểm soát từ máy chủ
          </span>
          <span>
            <FileQuestion size={20} aria-hidden="true" /> Xem đáp án và lời giải sau khi nộp
          </span>
        </div>
      </section>

      <section className="section-block" aria-labelledby="topic-list-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Danh sách</p>
            <h2 id="topic-list-title">Chuyên đề hiện có</h2>
          </div>
          {!loading && <span className="count-badge">{topics.length} chuyên đề</span>}
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : topics.length === 0 ? (
          <div className="state-card">
            <CalendarClock size={30} aria-hidden="true" />
            <strong>Chưa có chuyên đề đang mở hoặc sắp mở</strong>
            <p>Vui lòng quay lại sau.</p>
          </div>
        ) : (
          <div className="topic-grid">
            {topics.map((topic) => {
              const upcoming = topic.effectiveStatus === 'UPCOMING';
              return (
                <article className="topic-card" key={topic.id}>
                  <div className="topic-card-topline">
                    <span className={`status-pill ${upcoming ? 'status-upcoming' : 'status-open'}`}>
                      {upcoming ? 'Sắp mở' : 'Đang mở'}
                    </span>
                    <span>{topic.questionCount} câu</span>
                  </div>
                  <h3>{topic.title}</h3>
                  <p>{topic.description || 'Chuyên đề kiến thức dành cho người tham gia.'}</p>
                  <dl className="topic-meta">
                    <div>
                      <dt>Thời lượng</dt>
                      <dd>
                        {topic.timeLimitSeconds
                          ? `${Math.ceil(topic.timeLimitSeconds / 60)} phút`
                          : 'Không giới hạn'}
                      </dd>
                    </div>
                    <div>
                      <dt>{upcoming ? 'Mở lúc' : 'Đóng lúc'}</dt>
                      <dd>
                        {formatDateTime(upcoming ? topic.opensAt : topic.closesAt) ||
                          'Theo thông báo'}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => navigate(`/chuyen-de/${encodeURIComponent(topic.slug)}`)}
                  >
                    {upcoming ? 'Xem thông tin' : 'Tham gia ngay'}
                    <ArrowRight size={18} aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
