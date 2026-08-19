import React, { useState } from 'react';
import { DatePicker, Page, useNavigate, useSnackbar } from 'zmp-ui';
import PageHeader from '@/components/PageHeader';
import {
  AppButton,
  AppCard,
  AppShell,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/ui';
import { apiCall } from '@/services/api';
import { logDevError } from '@/utils/zaloHelper';

const timeSlots = [
  { value: '08:00', label: '8:00', period: 'Sang' },
  { value: '08:30', label: '8:30', period: 'Sang' },
  { value: '09:00', label: '9:00', period: 'Sang' },
  { value: '09:30', label: '9:30', period: 'Sang' },
  { value: '10:00', label: '10:00', period: 'Sang' },
  { value: '10:30', label: '10:30', period: 'Sang' },
  { value: '13:30', label: '13:30', period: 'Chieu' },
  { value: '14:00', label: '14:00', period: 'Chieu' },
  { value: '14:30', label: '14:30', period: 'Chieu' },
  { value: '15:00', label: '15:00', period: 'Chieu' },
  { value: '15:30', label: '15:30', period: 'Chieu' },
  { value: '16:00', label: '16:00', period: 'Chieu' },
  { value: '16:30', label: '16:30', period: 'Chieu' },
];
const categoryOptions = [
  { value: 'HO_TICH', label: 'Hộ tịch (khai sinh, khai tử...)' },
  { value: 'CU_TRU', label: 'Cư trú (đăng ký tạm trú...)' },
  { value: 'CHUNG_THUC', label: 'Chứng thực giấy tờ' },
  { value: 'DAT_DAI', label: 'Đất đai - Xây dựng' },
  { value: 'XA_HOI', label: 'Chính sách xã hội' },
  { value: 'KHAC', label: 'Vấn đề khác' },
];
const formatApiDate = (value: Date) => {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const BookingCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [userName, setUserName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState<Date>(new Date());
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async () => {
    let error = '';
    if (!userName.trim() || !phone.trim() || !category || !time || !description.trim())
      error = 'Vui lòng điền đầy đủ thông tin!';
    else if (!/^\d{10,11}$/.test(phone.trim())) error = 'Số điện thoại không hợp lệ!';
    else if (description.trim().length < 10) error = 'Nội dung cần tư vấn tối thiểu 10 ký tự.';
    setFormError(error);
    if (error) {
      snackbar.openSnackbar({ type: 'warning', text: error });
      return;
    }
    setLoading(true);
    try {
      await apiCall('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          field: category,
          preferredDate: formatApiDate(date),
          preferredTime: time,
          description: description.trim(),
          contactName: userName.trim(),
          contactPhone: phone.trim(),
        }),
      });
      snackbar.openSnackbar({
        type: 'success',
        text: 'Đặt lịch thành công! Cán bộ sẽ xác nhận lại qua Zalo.',
      });
      setTimeout(() => navigate('/booking', { replace: true }), 1000);
    } catch (error) {
      logDevError('Error in booking submission:', error);
      snackbar.openSnackbar({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Không thể gửi thông tin đặt lịch. Vui lòng thử lại.',
      });
    } finally {
      setLoading(false);
    }
  };

  const renderSlots = (period: 'Sang' | 'Chieu', label: string) => (
    <fieldset className="workflow-time-group">
      <legend>{label}</legend>
      <div className="workflow-time-grid">
        {timeSlots
          .filter((slot) => slot.period === period)
          .map((slot) => (
            <button
              key={slot.value}
              type="button"
              className="workflow-time-slot"
              aria-pressed={time === slot.value}
              onClick={() => setTime(slot.value)}
            >
              {slot.label}
            </button>
          ))}
      </div>
    </fieldset>
  );

  return (
    <Page className="page workflow-page">
      <AppShell
        header={<PageHeader title="Đặt lịch mới" />}
        contentClassName="workflow-page__content workflow-page__content--form"
        contentLabel="Biểu mẫu đặt lịch tiếp dân"
        footer={
          <div className="workflow-sticky-action">
            <AppButton
              fullWidth
              loading={loading}
              loadingLabel="Đang xử lý đặt lịch"
              onClick={handleSubmit}
            >
              Đặt lịch hẹn
            </AppButton>
          </div>
        }
      >
        <form className="workflow-form" onSubmit={(event) => event.preventDefault()} noValidate>
          <p className="workflow-form__intro">
            Các trường có dấu <span aria-hidden="true">*</span> là bắt buộc.
          </p>
          {formError && (
            <div className="workflow-form__error" role="alert">
              <strong>Thông tin chưa hợp lệ</strong>
              <span>{formError}</span>
            </div>
          )}
          <AppCard className="workflow-form__section">
            <TextField
              label="Họ và tên"
              required
              autoComplete="name"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              placeholder="Nhập họ và tên"
            />
            <TextField
              label="Số điện thoại"
              required
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Nhập số điện thoại liên hệ"
            />
            <SelectField
              label="Lĩnh vực cần tư vấn"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Chọn lĩnh vực</option>
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </SelectField>
          </AppCard>
          <AppCard className="workflow-form__section">
            <div className="workflow-picker-field">
              <label>
                Ngày hẹn <span aria-hidden="true">*</span>
              </label>
              <DatePicker
                placeholder="Chọn ngày"
                value={date}
                onChange={(value) => setDate(value as Date)}
                mask
                maskClosable
                title="Chọn ngày"
              />
            </div>
            <div className="workflow-field-heading">
              <strong>Khung giờ mong muốn *</strong>
              <span>{time ? `Đã chọn ${time}` : 'Chưa chọn'}</span>
            </div>
            {renderSlots('Sang', 'Buổi sáng')}
            {renderSlots('Chieu', 'Buổi chiều')}
            <TextAreaField
              label="Nội dung cần tư vấn"
              required
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              helperText="Khung giờ chính xác sẽ được cán bộ duyệt và xác nhận qua Zalo."
              placeholder="Nhập nội dung, hồ sơ hoặc vấn đề cần cán bộ hỗ trợ"
            />
          </AppCard>
        </form>
      </AppShell>
    </Page>
  );
};

export default BookingCreatePage;
