import React, { useEffect, useState } from 'react';
import { Page, useNavigate, useSnackbar } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import {
  AppButton,
  AppCard,
  AppShell,
  Badge,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeader,
} from '@/components/ui';
import { apiCall } from '@/services/api';

type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'RESCHEDULED'
  | 'COMPLETED'
  | 'CANCELLED';
type BookingField = 'HO_TICH' | 'CU_TRU' | 'CHUNG_THUC' | 'DAT_DAI' | 'XA_HOI' | 'KHAC';
type BookingItem = {
  id: string;
  code: string;
  field: BookingField;
  preferredDate: string;
  preferredTime: string;
  confirmedDate?: string | null;
  confirmedTime?: string | null;
  status: BookingStatus;
  description: string;
  rejectionReason?: string | null;
  rescheduledNote?: string | null;
};

const fieldLabels: Record<BookingField, string> = {
  HO_TICH: 'Hộ tịch',
  CU_TRU: 'Cư trú',
  CHUNG_THUC: 'Chứng thực',
  DAT_DAI: 'Đất đai - Xây dựng',
  XA_HOI: 'Chính sách xã hội',
  KHAC: 'Vấn đề khác',
};
const statusLabels: Record<BookingStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  REJECTED: 'Đã từ chối',
  RESCHEDULED: 'Đã dời lịch',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy',
};
const statusTone = (status: BookingStatus): 'success' | 'warning' | 'error' | 'info' => {
  if (status === 'PENDING') return 'warning';
  if (status === 'CONFIRMED' || status === 'RESCHEDULED' || status === 'COMPLETED')
    return 'success';
  if (status === 'REJECTED' || status === 'CANCELLED') return 'error';
  return 'info';
};
const formatDate = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(value));

const BookingIndexPage: React.FC = () => {
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [cancellingId, setCancellingId] = useState<string>();

  const loadBookings = async () => {
    setLoading(true);
    setLoadError(false);
    try {
      setBookings(await apiCall<BookingItem[]>('/api/bookings/me?page=1&limit=20'));
    } catch (error) {
      setLoadError(true);
      snackbar.openSnackbar({
        type: 'error',
        text: error instanceof Error ? error.message : 'Không thể tải lịch hẹn',
      });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id: string) => {
    setCancellingId(id);
    try {
      await apiCall(`/api/bookings/${id}`, { method: 'DELETE' });
      snackbar.openSnackbar({ type: 'success', text: 'Đã hủy lịch hẹn thành công' });
      await loadBookings();
    } catch (error) {
      snackbar.openSnackbar({
        type: 'error',
        text: error instanceof Error ? error.message : 'Không thể hủy lịch hẹn',
      });
    } finally {
      setCancellingId(undefined);
    }
  };

  return (
    <Page className="page workflow-page">
      <AppShell
        header={<PageHeader title="Đặt lịch tiếp dân" />}
        contentClassName="workflow-page__content"
        contentLabel="Lịch hẹn tiếp dân"
      >
        <AppCard className="workflow-office-hours">
          <span className="workflow-office-hours__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <div>
            <strong>Giờ tiếp dân</strong>
            <p>Thứ 2 - Thứ 6: 8:00 - 11:30 và 13:30 - 17:00</p>
          </div>
        </AppCard>
        <AppButton fullWidth onClick={() => navigate('/booking-create')}>
          Đặt lịch mới
        </AppButton>
        <SectionHeader
          title="Lịch hẹn của bạn"
          action={<Badge tone="primary">{bookings.length} lịch</Badge>}
        />
        <div className="workflow-list" aria-live="polite">
          {loading && <LoadingState label="Đang tải lịch hẹn" rows={3} />}
          {!loading && loadError && (
            <ErrorState
              title="Chưa tải được lịch hẹn"
              description="Vui lòng kiểm tra kết nối và thử lại."
              onRetry={loadBookings}
            />
          )}
          {!loading && !loadError && bookings.length === 0 && (
            <EmptyState
              title="Bạn chưa có lịch hẹn nào"
              description="Đặt lịch mới để chọn thời gian phù hợp."
              action={
                <AppButton onClick={() => navigate('/booking-create')}>Đặt lịch mới</AppButton>
              }
            />
          )}
          {!loading &&
            !loadError &&
            bookings.map((booking) => {
              const dateText = `${formatDate(booking.confirmedDate || booking.preferredDate)} - ${booking.confirmedTime || booking.preferredTime}`;
              return (
                <AppCard variant="elevated" className="workflow-booking-card" key={booking.id}>
                  <div className="workflow-booking-card__header">
                    <span className="workflow-booking-card__icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24">
                        <path d="M7 3v3m10-3v3M4 9h16M5 5h14v15H5V5Z" />
                      </svg>
                    </span>
                    <div>
                      <strong>{dateText}</strong>
                      <span>{fieldLabels[booking.field]}</span>
                      <small>Mã: {booking.code}</small>
                    </div>
                    <Badge tone={statusTone(booking.status)}>{statusLabels[booking.status]}</Badge>
                  </div>
                  {booking.rejectionReason && (
                    <p className="workflow-booking-card__notice workflow-booking-card__notice--error">
                      <strong>Lý do:</strong> {booking.rejectionReason}
                    </p>
                  )}
                  {booking.rescheduledNote && (
                    <p className="workflow-booking-card__notice">
                      <strong>Ghi chú:</strong> {booking.rescheduledNote}
                    </p>
                  )}
                  {['PENDING', 'CONFIRMED', 'RESCHEDULED'].includes(booking.status) && (
                    <div className="workflow-booking-card__actions">
                      <AppButton
                        variant="danger"
                        loading={cancellingId === booking.id}
                        loadingLabel="Đang hủy lịch"
                        onClick={() => handleCancel(booking.id)}
                      >
                        Hủy lịch
                      </AppButton>
                    </div>
                  )}
                </AppCard>
              );
            })}
        </div>
      </AppShell>
    </Page>
  );
};

export default BookingIndexPage;
