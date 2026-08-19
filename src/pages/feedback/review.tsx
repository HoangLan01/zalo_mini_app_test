import React, { useRef, useState } from 'react';
import { Page, useNavigate, useSnackbar } from 'zmp-ui';
import { chooseImage, openChat } from 'zmp-sdk/apis';
import PageHeader from '@/components/PageHeader';
import {
  AppButton,
  AppCard,
  AppShell,
  IconButton,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/ui';
import { logDevError } from '@/utils/zaloHelper';

const units = [
  'Tư pháp hộ tịch',
  'Tư pháp chứng thực',
  'Lao động TBXH',
  'Văn hoá thông tin',
  'Tài nguyên môi trường',
  'Đô thị xây dựng',
  'Phòng Văn hoá - Xã hội',
  'Phòng Kinh tế, hạ tầng, đô thị',
  'Văn phòng',
  'Công an phường',
  'Quân sự phường',
];

const ReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [userName, setUserName] = useState('');
  const [unit, setUnit] = useState('');
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [botPos, setBotPos] = useState({ x: window.innerWidth - 70, y: window.innerHeight - 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [botVisible, setBotVisible] = useState(true);
  const dragItem = useRef<{ offsetX: number; offsetY: number } | null>(null);

  const handlePickImages = async () => {
    try {
      const { filePaths } = await chooseImage({ count: 3, sourceType: ['album', 'camera'] });
      setImages([...images, ...filePaths].slice(0, 3));
    } catch (error) {
      logDevError('Error picking review images:', error);
    }
  };
  const handleOpenOA = async () => {
    try {
      await openChat({
        type: 'oa',
        id: import.meta.env.VITE_ZALO_OA_ID,
        message: 'Xin chào, tôi cần hỗ trợ về dịch vụ công',
      });
    } catch {
      window.open(`https://zalo.me/${import.meta.env.VITE_ZALO_OA_ID}`, '_blank');
    }
  };
  const handleSubmit = async () => {
    let error = '';
    if (!unit) error = 'Vui lòng chọn tổ đơn vị';
    else if (rating === 0) error = 'Vui lòng chọn mức độ đánh giá';
    else if (!content.trim()) error = 'Vui lòng nhập nội dung đánh giá';
    setFormError(error);
    if (error) {
      snackbar.openSnackbar({ type: 'warning', text: error });
      return;
    }
    setSubmitting(true);
    const ratingTexts = [
      'Rất không hài lòng',
      'Không hài lòng',
      'Bình thường',
      'Hài lòng',
      'Rất hài lòng',
    ];
    const message = `[ĐÁNH GIÁ MỚI]\n- Người gửi: ${userName || 'Ẩn danh'}\n- SĐT: ${phoneNumber || 'Không cung cấp'}\n- Đơn vị: ${unit}\n- Mức độ: ${rating} sao (${ratingTexts[rating - 1]})\n- Nội dung: ${content}`;
    try {
      await openChat({ type: 'oa', id: import.meta.env.VITE_ZALO_OA_ID, message });
      snackbar.openSnackbar({ type: 'success', text: 'Đánh giá đã được gửi thành công!' });
      setTimeout(() => navigate('/', { replace: true }), 1500);
    } catch (error) {
      logDevError('Error sending review to OA:', error);
      snackbar.openSnackbar({ type: 'error', text: 'Không thể gửi đánh giá. Vui lòng thử lại.' });
    } finally {
      setSubmitting(false);
    }
  };
  const onTouchStart = (event: React.TouchEvent) => {
    setIsDragging(true);
    const touch = event.touches[0];
    dragItem.current = { offsetX: touch.clientX - botPos.x, offsetY: touch.clientY - botPos.y };
  };
  const onTouchMove = (event: React.TouchEvent) => {
    if (!isDragging || !dragItem.current) return;
    const touch = event.touches[0];
    setBotPos({
      x: Math.max(0, Math.min(touch.clientX - dragItem.current.offsetX, window.innerWidth - 60)),
      y: Math.max(0, Math.min(touch.clientY - dragItem.current.offsetY, window.innerHeight - 60)),
    });
  };
  const onTouchEnd = () => {
    setIsDragging(false);
    const distance = Math.sqrt(
      Math.pow(botPos.x + 30 - window.innerWidth / 2, 2) +
        Math.pow(botPos.y + 30 - (window.innerHeight - 100), 2)
    );
    if (distance < 60) {
      setBotVisible(false);
      snackbar.openSnackbar({ type: 'info', text: 'Đã ẩn Trợ lý ảo' });
    }
  };

  return (
    <Page className="page workflow-page">
      <AppShell
        header={<PageHeader title="Đánh giá" />}
        contentClassName="workflow-page__content workflow-page__content--form"
        contentLabel="Biểu mẫu đánh giá"
        footer={
          <div className="workflow-sticky-action">
            <AppButton
              fullWidth
              loading={submitting}
              loadingLabel="Đang gửi đánh giá"
              onClick={handleSubmit}
            >
              Gửi đánh giá
            </AppButton>
          </div>
        }
      >
        <form className="workflow-form" onSubmit={(event) => event.preventDefault()} noValidate>
          <p className="workflow-form__intro">
            Chia sẻ trải nghiệm để phường cải thiện chất lượng phục vụ.
          </p>
          {formError && (
            <div className="workflow-form__error" role="alert">
              <strong>Thông tin chưa hợp lệ</strong>
              <span>{formError}</span>
            </div>
          )}
          <AppCard className="workflow-form__section">
            <TextField
              label="Số điện thoại"
              inputMode="numeric"
              autoComplete="tel"
              value={phoneNumber}
              onChange={(event) =>
                setPhoneNumber(event.target.value.replace(/[^\d]/g, '').slice(0, 11))
              }
              helperText="Không bắt buộc"
              placeholder="Nhập số điện thoại"
            />
            <TextField
              label="Tên của bạn"
              autoComplete="name"
              value={userName}
              onChange={(event) => setUserName(event.target.value)}
              helperText="Không bắt buộc"
              placeholder="Nhập tên của bạn"
            />
            <SelectField
              label="Tổ đơn vị"
              required
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
            >
              <option value="">Chọn tổ đơn vị</option>
              {units.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </SelectField>
            <fieldset className="workflow-rating">
              <legend>Đánh giá *</legend>
              <div className="workflow-rating__options">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="workflow-rating__button"
                    aria-label={`${star} sao`}
                    aria-pressed={rating === star}
                    onClick={() => setRating(star)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  </button>
                ))}
              </div>
              <p aria-live="polite">{rating ? `Đã chọn ${rating}/5 sao` : 'Chưa chọn mức độ'}</p>
            </fieldset>
            <TextAreaField
              label="Nội dung đánh giá"
              required
              maxLength={1000}
              rows={5}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              helperText={`${content.length}/1000 ký tự`}
              placeholder="Nội dung đánh giá"
            />
          </AppCard>
          <AppCard className="workflow-form__section">
            <div className="workflow-field-heading">
              <strong>Hình ảnh</strong>
              <span>Tối đa 3 ảnh</span>
            </div>
            <div className="workflow-attachments">
              {images.map((img, index) => (
                <div className="workflow-attachment" key={`${img}-${index}`}>
                  <img src={img} alt={`Ảnh đính kèm ${index + 1}`} width="88" height="88" />
                  <IconButton
                    className="workflow-attachment__remove"
                    variant="danger"
                    label={`Xóa ảnh đính kèm ${index + 1}`}
                    onClick={() => setImages(images.filter((_, itemIndex) => itemIndex !== index))}
                    icon={
                      <svg viewBox="0 0 24 24">
                        <path d="m6 6 12 12M18 6 6 18" />
                      </svg>
                    }
                  />
                </div>
              ))}
              {images.length < 3 && (
                <button
                  type="button"
                  className="workflow-attachment-add"
                  onClick={handlePickImages}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h4l2-2h4l2 2h4v12H4V7Zm8 3v6m-3-3h6" />
                  </svg>
                  <span>Thêm ảnh</span>
                </button>
              )}
            </div>
          </AppCard>
          <AppButton variant="secondary" fullWidth onClick={handleOpenOA}>
            Mở Trợ lý ảo
          </AppButton>
        </form>
      </AppShell>
      {botVisible && (
        <button
          type="button"
          className="workflow-assistant"
          aria-label="Mở Trợ lý ảo, có thể kéo để di chuyển"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          onClick={() => {
            if (!isDragging) handleOpenOA();
          }}
          style={{ left: `${botPos.x}px`, top: `${botPos.y}px` }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <circle cx="12" cy="5" r="2" />
            <path d="M12 7v4M8 15h.01M16 15h.01" />
          </svg>
          <span>Trợ lý ảo</span>
        </button>
      )}
      {isDragging && botVisible && (
        <div className="workflow-assistant-delete" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </div>
      )}
    </Page>
  );
};

export default ReviewPage;
