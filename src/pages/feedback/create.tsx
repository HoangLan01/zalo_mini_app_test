import React, { useState } from 'react';
import { Page, useLocation, useNavigate, useSnackbar } from 'zmp-ui';
import { authorize, chooseImage, getLocation } from 'zmp-sdk/apis';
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
import { apiCall, uploadFeedbackImages } from '@/services/api';

type FeedbackType = 'FIELD' | 'SERVICE_ATTITUDE';
type FeedbackCategory = 'HA_TANG' | 'VE_SINH' | 'TRAT_TU' | 'AN_NINH' | 'KHAC';

const categoryOptions: Array<{ value: FeedbackCategory; label: string }> = [
  { value: 'HA_TANG', label: 'Hạ tầng - Đường sá' },
  { value: 'VE_SINH', label: 'Vệ sinh môi trường' },
  { value: 'TRAT_TU', label: 'Trật tự đô thị' },
  { value: 'AN_NINH', label: 'An ninh - Trật tự' },
  { value: 'KHAC', label: 'Vấn đề khác' },
];

const serviceUnits = [
  'Tư pháp hộ tịch',
  'Tư pháp chứng thực',
  'Lao động TBXH',
  'Văn hóa thông tin',
  'Tài nguyên môi trường',
  'Đô thị xây dựng',
  'Văn phòng',
  'Công an phường',
  'Quân sự phường',
];

const FeedbackCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const { state } = useLocation();
  const type = ((state as { type?: FeedbackType } | undefined)?.type || 'FIELD') as FeedbackType;
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FeedbackCategory | ''>('');
  const [description, setDescription] = useState('');
  const [serviceUnit, setServiceUnit] = useState('');
  const [satisfactionScore, setSatisfactionScore] = useState(0);
  const [contactPhone, setContactPhone] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [locationObj, setLocationObj] = useState<{ latitude: number; longitude: number } | null>(
    null
  );
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const isServiceAttitude = type === 'SERVICE_ATTITUDE';

  const fetchLocation = async () => {
    setLoadingLocation(true);
    try {
      await authorize({ scopes: ['scope.userLocation'] });
      const { latitude, longitude } = await getLocation({});
      if (latitude == null || longitude == null) throw new Error('Missing coordinates');
      setLocationObj({ latitude: Number(latitude), longitude: Number(longitude) });
    } catch {
      snackbar.openSnackbar({
        type: 'error',
        text: 'Không thể lấy vị trí. Vui lòng cấp quyền truy cập vị trí.',
      });
    } finally {
      setLoadingLocation(false);
    }
  };

  const handlePickImages = async () => {
    try {
      const { filePaths } = await chooseImage({
        count: 3 - images.length,
        sourceType: ['album', 'camera'],
      });
      setImages([...images, ...filePaths].slice(0, 3));
    } catch {
      // User cancelled the picker.
    }
  };

  const validate = () => {
    if (!/^\d{10,11}$/.test(contactPhone.trim())) return 'Số điện thoại không hợp lệ';
    if (isServiceAttitude) {
      if (!serviceUnit.trim()) return 'Vui lòng chọn đơn vị';
      if (satisfactionScore < 1 || satisfactionScore > 5)
        return 'Vui lòng chọn mức đánh giá từ 1-5 sao';
      if (!description.trim()) return 'Vui lòng nhập nội dung phản ánh';
      return '';
    }
    if (title.trim().length < 10) return 'Tiêu đề cần tối thiểu 10 ký tự';
    if (!category) return 'Vui lòng chọn danh mục';
    if (description.trim().length < 20) return 'Mô tả cần tối thiểu 20 ký tự';
    return '';
  };

  const handleSubmit = async () => {
    const error = validate();
    setFormError(error);
    if (error) {
      snackbar.openSnackbar({ type: 'warning', text: error });
      return;
    }
    setSubmitting(true);
    try {
      const imageUrls = isServiceAttitude ? [] : await uploadFeedbackImages(images);
      await apiCall('/api/feedbacks', {
        method: 'POST',
        body: JSON.stringify(
          isServiceAttitude
            ? {
                type: 'SERVICE_ATTITUDE',
                serviceUnit: serviceUnit.trim(),
                satisfactionScore,
                contactPhone: contactPhone.trim(),
                description: description.trim(),
              }
            : {
                type: 'FIELD',
                title: title.trim(),
                category,
                contactPhone: contactPhone.trim(),
                description: description.trim(),
                imageUrls,
                latitude: locationObj?.latitude,
                longitude: locationObj?.longitude,
              }
        ),
      });
      snackbar.openSnackbar({ type: 'success', text: 'Đã gửi phản ánh thành công!' });
      navigate('/feedback', { replace: true, state: { type } });
    } catch (err) {
      snackbar.openSnackbar({
        type: 'error',
        text: err instanceof Error ? err.message : 'Không thể gửi phản ánh',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Page className="page workflow-page">
      <AppShell
        header={
          <PageHeader
            title={isServiceAttitude ? 'Phản ánh thái độ phục vụ' : 'Phản ánh hiện trường'}
          />
        }
        contentClassName="workflow-page__content workflow-page__content--form"
        contentLabel="Biểu mẫu tạo phản ánh"
        footer={
          <div className="workflow-sticky-action">
            <AppButton
              fullWidth
              onClick={handleSubmit}
              loading={submitting}
              loadingLabel="Đang gửi phản ánh"
            >
              Gửi phản ánh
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
            {isServiceAttitude ? (
              <>
                <SelectField
                  label="Đơn vị"
                  required
                  value={serviceUnit}
                  onChange={(event) => setServiceUnit(event.target.value)}
                >
                  <option value="">Chọn đơn vị</option>
                  {serviceUnits.map((unit) => (
                    <option value={unit} key={unit}>
                      {unit}
                    </option>
                  ))}
                </SelectField>
                <fieldset className="workflow-rating">
                  <legend>Mức độ hài lòng *</legend>
                  <div className="workflow-rating__options">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="workflow-rating__button"
                        aria-label={`${star} sao`}
                        aria-pressed={satisfactionScore === star}
                        onClick={() => setSatisfactionScore(star)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                        </svg>
                      </button>
                    ))}
                  </div>
                  <p aria-live="polite">
                    {satisfactionScore ? `Đã chọn ${satisfactionScore}/5 sao` : 'Chưa chọn mức độ'}
                  </p>
                </fieldset>
              </>
            ) : (
              <>
                <TextField
                  label="Tiêu đề"
                  required
                  maxLength={100}
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Mô tả ngắn gọn vấn đề cần phản ánh"
                />
                <SelectField
                  label="Danh mục"
                  required
                  value={category}
                  onChange={(event) => setCategory(event.target.value as FeedbackCategory)}
                >
                  <option value="">Chọn danh mục</option>
                  {categoryOptions.map((option) => (
                    <option value={option.value} key={option.value}>
                      {option.label}
                    </option>
                  ))}
                </SelectField>
              </>
            )}

            <TextField
              label="Số điện thoại liên hệ"
              required
              inputMode="numeric"
              autoComplete="tel"
              value={contactPhone}
              onChange={(event) =>
                setContactPhone(event.target.value.replace(/[^\d]/g, '').slice(0, 11))
              }
              placeholder="Nhập số điện thoại để cán bộ liên hệ lại"
            />
            <TextAreaField
              label="Nội dung"
              required
              maxLength={1000}
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              helperText={`${description.length}/1000 ký tự`}
              placeholder={
                isServiceAttitude
                  ? 'Nhập nội dung phản ánh thái độ phục vụ...'
                  : 'Mô tả đầy đủ vấn đề bạn muốn phản ánh...'
              }
            />
          </AppCard>

          {!isServiceAttitude && (
            <AppCard className="workflow-form__section">
              <div className="workflow-field-heading">
                <strong>Ảnh đính kèm</strong>
                <span>Tối đa 3 ảnh</span>
              </div>
              <div className="workflow-attachments">
                {images.map((img, index) => (
                  <div className="workflow-attachment" key={img}>
                    <img src={img} alt={`Ảnh đính kèm ${index + 1}`} width="88" height="88" />
                    <IconButton
                      className="workflow-attachment__remove"
                      variant="danger"
                      label={`Xóa ảnh đính kèm ${index + 1}`}
                      onClick={() =>
                        setImages(images.filter((_, itemIndex) => itemIndex !== index))
                      }
                      icon={
                        <svg viewBox="0 0 24 24" aria-hidden="true">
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

              <div className="workflow-location">
                <div>
                  <strong>Vị trí</strong>
                  <p>Không bắt buộc, chỉ dùng để xác định nơi xảy ra phản ánh.</p>
                </div>
                {locationObj ? (
                  <p className="workflow-location__success" role="status">
                    Đã lấy vị trí ({locationObj.latitude.toFixed(4)},{' '}
                    {locationObj.longitude.toFixed(4)})
                  </p>
                ) : (
                  <AppButton
                    variant="secondary"
                    fullWidth
                    onClick={fetchLocation}
                    loading={loadingLocation}
                    loadingLabel="Đang lấy vị trí"
                  >
                    Lấy vị trí hiện tại
                  </AppButton>
                )}
              </div>
            </AppCard>
          )}
        </form>
      </AppShell>
    </Page>
  );
};

export default FeedbackCreatePage;
