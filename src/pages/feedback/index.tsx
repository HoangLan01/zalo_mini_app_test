import React, { useEffect, useState } from 'react';
import { Page, useLocation, useNavigate, useSnackbar } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import {
  AppButton,
  AppCard,
  AppShell,
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  SegmentedControl,
} from '@/components/ui';
import { apiCall } from '@/services/api';

type FeedbackType = 'FIELD' | 'SERVICE_ATTITUDE';
type FeedbackStatus = 'PENDING' | 'PROCESSING' | 'TRANSFERRED' | 'RESOLVED';
type FeedbackTab = 'mine' | 'resolved';
type FeedbackItem = {
  id: string;
  code: string;
  type: FeedbackType;
  title: string;
  description: string;
  status: FeedbackStatus;
  category: string;
  serviceUnit?: string | null;
  satisfactionScore?: number | null;
  imageUrls: string[];
  response?: string | null;
  createdAt: string;
};

const statusLabels: Record<FeedbackStatus, string> = {
  PENDING: 'Đang tiếp nhận',
  PROCESSING: 'Đang xử lý',
  TRANSFERRED: 'Đã chuyển đơn vị',
  RESOLVED: 'Đã giải quyết',
};

const statusTones: Record<FeedbackStatus, 'success' | 'primary' | 'warning' | 'info'> = {
  PENDING: 'warning',
  PROCESSING: 'primary',
  TRANSFERRED: 'info',
  RESOLVED: 'success',
};

const typeLabels: Record<FeedbackType, string> = {
  FIELD: 'Hiện trường',
  SERVICE_ATTITUDE: 'Thái độ phục vụ',
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));

const FeedbackIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const snackbar = useSnackbar();
  const [activeTab, setActiveTab] = useState<FeedbackTab>('mine');
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const selectedType = ((state as { type?: FeedbackType } | undefined)?.type ||
    'FIELD') as FeedbackType;

  const loadFeedbacks = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const data = await apiCall<FeedbackItem[]>('/api/feedbacks/me?page=1&limit=20');
      setFeedbacks(data);
    } catch (err) {
      setLoadError(true);
      snackbar.openSnackbar({
        type: 'error',
        text: err instanceof Error ? err.message : 'Không thể tải danh sách phản ánh',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeedbacks();
  }, []);

  const visibleFeedbacks =
    activeTab === 'resolved'
      ? feedbacks.filter((item) => item.status === 'RESOLVED')
      : feedbacks.filter((item) => item.status !== 'RESOLVED');

  const stats = [
    { count: feedbacks.filter((item) => item.status === 'PENDING').length, label: 'Chờ xử lý' },
    {
      count: feedbacks.filter((item) => ['PROCESSING', 'TRANSFERRED'].includes(item.status)).length,
      label: 'Đang xử lý',
    },
    { count: feedbacks.filter((item) => item.status === 'RESOLVED').length, label: 'Đã xong' },
  ];

  return (
    <Page className="page workflow-page">
      <AppShell
        header={<PageHeader title="Phản ánh, kiến nghị" />}
        contentClassName="workflow-page__content"
        contentLabel="Danh sách phản ánh, kiến nghị"
      >
        <AppCard variant="metric" className="workflow-stats" aria-label="Tổng hợp phản ánh">
          {stats.map((stat) => (
            <div className="workflow-stat" key={stat.label}>
              <strong>{stat.count}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </AppCard>

        <SegmentedControl
          label="Lọc phản ánh theo trạng thái"
          value={activeTab}
          onChange={setActiveTab}
          options={[
            { value: 'mine', label: 'Đang xử lý' },
            { value: 'resolved', label: 'Đã giải quyết' },
          ]}
        />

        <div className="workflow-list" aria-live="polite">
          {loading && <LoadingState label="Đang tải phản ánh" rows={3} />}
          {!loading && loadError && (
            <ErrorState
              title="Chưa tải được phản ánh"
              description="Vui lòng kiểm tra kết nối và thử lại."
              onRetry={loadFeedbacks}
            />
          )}
          {!loading && !loadError && visibleFeedbacks.length === 0 && (
            <EmptyState
              title="Chưa có phản ánh nào"
              description="Tạo phản ánh mới để gửi thông tin đến phường."
              action={
                <AppButton
                  onClick={() => navigate('/feedback-create', { state: { type: selectedType } })}
                >
                  Tạo phản ánh
                </AppButton>
              }
            />
          )}
          {!loading &&
            !loadError &&
            visibleFeedbacks.map((item) => (
              <button
                type="button"
                key={item.id}
                className="workflow-list-card"
                onClick={() => navigate('/feedback-detail', { state: { id: item.id } })}
                aria-label={`${item.title}, ${statusLabels[item.status]}`}
              >
                {item.imageUrls?.[0] ? (
                  <img
                    className="workflow-list-card__media"
                    src={item.imageUrls[0]}
                    alt=""
                    width="72"
                    height="72"
                  />
                ) : (
                  <span className="workflow-list-card__placeholder" aria-hidden="true">
                    {item.type === 'SERVICE_ATTITUDE' ? `${item.satisfactionScore || 0}/5` : 'PA'}
                  </span>
                )}
                <span className="workflow-list-card__body">
                  <span className="workflow-list-card__meta">
                    <span>{item.code}</span>
                    <Badge tone={statusTones[item.status]}>{statusLabels[item.status]}</Badge>
                  </span>
                  <strong>{item.title}</strong>
                  <span className="workflow-list-card__type">{typeLabels[item.type]}</span>
                  <span>{formatDate(item.createdAt)}</span>
                </span>
                <svg className="workflow-list-card__chevron" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
            ))}
        </div>

        <AppButton
          className="workflow-fab"
          aria-label="Tạo phản ánh mới"
          onClick={() => navigate('/feedback-create', { state: { type: selectedType } })}
          leadingIcon={
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          }
        >
          Tạo phản ánh
        </AppButton>
      </AppShell>
    </Page>
  );
};

export default FeedbackIndexPage;
