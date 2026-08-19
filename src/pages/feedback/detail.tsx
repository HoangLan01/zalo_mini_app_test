import React, { useEffect, useState } from 'react';
import { Page, useLocation, useSnackbar } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import { AppCard, AppShell, Badge, EmptyState, LoadingState, SectionHeader } from '@/components/ui';
import { apiCall } from '@/services/api';

type FeedbackType = 'FIELD' | 'SERVICE_ATTITUDE';
type FeedbackStatus = 'PENDING' | 'PROCESSING' | 'TRANSFERRED' | 'RESOLVED';
type FeedbackDetail = {
  id: string;
  code: string;
  type: FeedbackType;
  title: string;
  category: string;
  serviceUnit?: string | null;
  satisfactionScore?: number | null;
  contactPhone?: string | null;
  description: string;
  imageUrls: string[];
  latitude?: number | null;
  longitude?: number | null;
  address?: string | null;
  status: FeedbackStatus;
  response?: string | null;
  respondedAt?: string | null;
  createdAt: string;
};

const statusLabels: Record<FeedbackStatus, string> = {
  PENDING: 'Đang tiếp nhận',
  PROCESSING: 'Đang xử lý',
  TRANSFERRED: 'Đã chuyển đơn vị',
  RESOLVED: 'Đã giải quyết',
};

const categoryLabels: Record<string, string> = {
  HA_TANG: 'Hạ tầng - Đường sá',
  VE_SINH: 'Vệ sinh môi trường',
  TRAT_TU: 'Trật tự đô thị',
  AN_NINH: 'An ninh - Trật tự',
  KHAC: 'Vấn đề khác',
};

const typeLabels: Record<FeedbackType, string> = {
  FIELD: 'Phản ánh hiện trường',
  SERVICE_ATTITUDE: 'Phản ánh thái độ phục vụ',
};

const statusTone = (status: FeedbackStatus): 'success' | 'primary' | 'warning' | 'info' => {
  if (status === 'RESOLVED') return 'success';
  if (status === 'PROCESSING') return 'primary';
  if (status === 'TRANSFERRED') return 'info';
  return 'warning';
};

const formatDateTime = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(value))
    : '';

const FeedbackDetailPage: React.FC = () => {
  const { state } = useLocation();
  const snackbar = useSnackbar();
  const feedbackId = (state as { id?: string } | undefined)?.id;
  const [feedback, setFeedback] = useState<FeedbackDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!feedbackId) return;
    setLoading(true);
    apiCall<FeedbackDetail>(`/api/feedbacks/${feedbackId}`)
      .then(setFeedback)
      .catch((err) =>
        snackbar.openSnackbar({
          type: 'error',
          text: err instanceof Error ? err.message : 'Không thể tải phản ánh',
        })
      )
      .finally(() => setLoading(false));
  }, [feedbackId, snackbar]);

  const locationText =
    feedback?.address ||
    (feedback?.latitude && feedback?.longitude
      ? `${feedback.latitude.toFixed(5)}, ${feedback.longitude.toFixed(5)}`
      : '');

  return (
    <Page className="page workflow-page">
      <AppShell
        header={<PageHeader title="Chi tiết phản ánh" />}
        contentClassName="workflow-page__content"
        contentLabel="Chi tiết phản ánh"
      >
        {feedback && (
          <>
            <AppCard variant="elevated" className="workflow-detail">
              <div className="workflow-detail__status">
                <Badge tone={statusTone(feedback.status)}>{statusLabels[feedback.status]}</Badge>
                <span>{feedback.code}</span>
              </div>
              <h1>{feedback.title}</h1>
              <dl className="workflow-detail__metadata">
                <div>
                  <dt>Loại phản ánh</dt>
                  <dd>{typeLabels[feedback.type]}</dd>
                </div>
                {feedback.type === 'SERVICE_ATTITUDE' ? (
                  <div>
                    <dt>Đơn vị và đánh giá</dt>
                    <dd>
                      {feedback.serviceUnit} - {feedback.satisfactionScore}/5 sao
                    </dd>
                  </div>
                ) : (
                  <div>
                    <dt>Danh mục</dt>
                    <dd>{categoryLabels[feedback.category] || feedback.category}</dd>
                  </div>
                )}
                {feedback.contactPhone && (
                  <div>
                    <dt>Số điện thoại liên hệ</dt>
                    <dd>{feedback.contactPhone}</dd>
                  </div>
                )}
                <div>
                  <dt>Thời gian gửi</dt>
                  <dd>{formatDateTime(feedback.createdAt)}</dd>
                </div>
              </dl>
              <p className="workflow-detail__description">{feedback.description}</p>

              {feedback.imageUrls?.length > 0 && (
                <div className="workflow-detail__gallery">
                  {feedback.imageUrls.map((img, index) => (
                    <img key={img} src={img} alt={`Ảnh đính kèm ${index + 1}`} />
                  ))}
                </div>
              )}

              {locationText && (
                <div className="workflow-detail__location">
                  <strong>Vị trí</strong>
                  <span>{locationText}</span>
                </div>
              )}
            </AppCard>
            <SectionHeader title="Phản hồi từ phường" />
            <AppCard className="workflow-response">
              <p>{feedback.response || 'Phản ánh đang được tiếp nhận và xử lý.'}</p>
              {feedback.respondedAt && (
                <span>Phản hồi lúc: {formatDateTime(feedback.respondedAt)}</span>
              )}
            </AppCard>
          </>
        )}
        {loading && <LoadingState label="Đang tải phản ánh" rows={3} />}
        {!loading && !feedback && (
          <EmptyState
            title="Không tìm thấy phản ánh"
            description="Phản ánh có thể không còn tồn tại hoặc đường dẫn chưa đầy đủ."
          />
        )}
      </AppShell>
    </Page>
  );
};

export default FeedbackDetailPage;
