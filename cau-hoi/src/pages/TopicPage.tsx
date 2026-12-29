import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Clock3, FileQuestion, RotateCcw, ShieldCheck, UserRound } from 'lucide-react';
import { ApiError, getDepartments, getTopic, registerParticipant, startAttempt } from '../api';
import { ErrorState, ErrorSummary, LoadingState } from '../components/States';
import { navigate } from '../router';
import {
  clearParticipant,
  clearPendingClientAttemptId,
  getOrCreateClientAttemptId,
  getStoredParticipant,
  saveAttemptAccess,
  saveParticipant,
} from '../storage';
import type { Department, ParticipantRegistration, TopicDetail } from '../types';

export default function TopicPage({ slug }: { slug: string }) {
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [storedParticipant, setStoredParticipant] = useState<ParticipantRegistration | null>(() =>
    getStoredParticipant(slug)
  );
  const [fullName, setFullName] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Array<{ fieldId: string; message: string }>>([]);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [topicData, departmentData] = await Promise.all([getTopic(slug), getDepartments()]);
      setTopic(topicData);
      setDepartments(departmentData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Không thể tải chuyên đề.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  const beginAttempt = async (registration: ParticipantRegistration) => {
    setStarting(true);
    setError('');
    try {
      const clientAttemptId = getOrCreateClientAttemptId(slug);
      const session = await startAttempt(slug, registration.participantToken, clientAttemptId);
      saveAttemptAccess(session.attempt.id, registration.participantToken, session);
      clearPendingClientAttemptId(slug);
      navigate(`/lam-bai/${session.attempt.id}`);
    } catch (startError) {
      if (startError instanceof ApiError && startError.status === 401) {
        clearParticipant(slug);
        setStoredParticipant(null);
        setError('Phiên tham gia cũ không còn hợp lệ. Vui lòng điền lại thông tin.');
      } else {
        setError(startError instanceof Error ? startError.message : 'Không thể bắt đầu lượt làm.');
      }
    } finally {
      setStarting(false);
    }
  };

  const submitRegistration = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Array<{ fieldId: string; message: string }> = [];
    if (fullName.trim().length < 2)
      nextErrors.push({ fieldId: 'full-name', message: 'Nhập họ và tên đầy đủ.' });
    if (!departmentId)
      nextErrors.push({ fieldId: 'department', message: 'Chọn đơn vị hoặc phòng ban.' });
    if (!consentAccepted)
      nextErrors.push({ fieldId: 'consent', message: 'Xác nhận đồng ý cung cấp thông tin.' });
    setFieldErrors(nextErrors);
    if (nextErrors.length > 0) {
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setStarting(true);
    setError('');
    try {
      const registration = await registerParticipant(slug, {
        fullName: fullName.trim(),
        departmentId,
        consentAccepted: true,
      });
      saveParticipant(slug, registration);
      setStoredParticipant(registration);
      await beginAttempt(registration);
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : 'Không thể đăng ký tham gia.'
      );
      setStarting(false);
    }
  };

  if (loading) return <LoadingState label="Đang tải thông tin chuyên đề…" />;
  if (error && !topic) return <ErrorState message={error} onRetry={() => void load()} />;
  if (!topic) return null;

  const isOpen = topic.effectiveStatus === 'OPEN';

  return (
    <div className="topic-detail-layout">
      <section className="topic-intro-card">
        <p className="eyebrow">Thông tin chuyên đề</p>
        <h1>{topic.title}</h1>
        <p>{topic.description || 'Chuyên đề kiến thức dành cho người tham gia.'}</p>
        <div className="topic-facts">
          <span>
            <FileQuestion size={20} aria-hidden="true" /> {topic.questionCount} câu hỏi
          </span>
          <span>
            <Clock3 size={20} aria-hidden="true" />{' '}
            {topic.timeLimitSeconds
              ? `${Math.ceil(topic.timeLimitSeconds / 60)} phút`
              : 'Không giới hạn thời gian'}
          </span>
          <span>
            <RotateCcw size={20} aria-hidden="true" />{' '}
            {topic.allowRetake ? 'Cho phép làm lại' : 'Chỉ một lượt làm'}
          </span>
        </div>
        {!isOpen && (
          <div className="inline-notice" role="status">
            Chuyên đề chưa mở. Bạn có thể xem thông tin nhưng chưa thể đăng ký làm bài.
          </div>
        )}
      </section>

      <section className="registration-card" aria-labelledby="registration-title">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Bước xác nhận</p>
            <h2 id="registration-title">Thông tin người tham gia</h2>
          </div>
          <UserRound size={28} aria-hidden="true" />
        </div>

        {error && (
          <div className="inline-error" role="alert">
            {error}
          </div>
        )}

        {storedParticipant && isOpen ? (
          <div className="stored-participant">
            <ShieldCheck size={30} aria-hidden="true" />
            <div>
              <strong>{storedParticipant.participant.fullName}</strong>
              <span>{storedParticipant.participant.departmentNameSnapshot}</span>
            </div>
            <button
              type="button"
              className="button button-primary"
              disabled={starting}
              onClick={() => void beginAttempt(storedParticipant)}
            >
              {starting ? 'Đang chuẩn bị…' : 'Bắt đầu lượt mới'}{' '}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="button button-ghost"
              disabled={starting}
              onClick={() => {
                clearParticipant(slug);
                setStoredParticipant(null);
              }}
            >
              Đổi người tham gia
            </button>
          </div>
        ) : (
          <form className="registration-form" onSubmit={submitRegistration} noValidate>
            <ErrorSummary errors={fieldErrors} summaryRef={errorSummaryRef} />
            <label htmlFor="full-name">
              Họ và tên <span aria-hidden="true">*</span>
            </label>
            <input
              id="full-name"
              name="fullName"
              autoComplete="name"
              maxLength={100}
              disabled={!isOpen || starting}
              aria-describedby={
                fieldErrors.some((item) => item.fieldId === 'full-name')
                  ? 'full-name-error'
                  : undefined
              }
              aria-invalid={fieldErrors.some((item) => item.fieldId === 'full-name')}
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
            {fieldErrors.find((item) => item.fieldId === 'full-name') && (
              <p className="field-error" id="full-name-error">
                Nhập họ và tên đầy đủ.
              </p>
            )}

            <label htmlFor="department">
              Đơn vị/phòng ban <span aria-hidden="true">*</span>
            </label>
            <select
              id="department"
              disabled={!isOpen || starting}
              aria-describedby={
                fieldErrors.some((item) => item.fieldId === 'department')
                  ? 'department-error'
                  : undefined
              }
              aria-invalid={fieldErrors.some((item) => item.fieldId === 'department')}
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
            >
              <option value="">Chọn đơn vị/phòng ban</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            {fieldErrors.find((item) => item.fieldId === 'department') && (
              <p className="field-error" id="department-error">
                Chọn đơn vị hoặc phòng ban.
              </p>
            )}

            <label className="consent-row" htmlFor="consent">
              <input
                id="consent"
                type="checkbox"
                disabled={!isOpen || starting}
                aria-describedby={
                  fieldErrors.some((item) => item.fieldId === 'consent')
                    ? 'consent-error'
                    : 'consent-help'
                }
                aria-invalid={fieldErrors.some((item) => item.fieldId === 'consent')}
                checked={consentAccepted}
                onChange={(event) => setConsentAccepted(event.target.checked)}
              />
              <span>
                Tôi đồng ý cung cấp họ tên và đơn vị để phục vụ việc tổ chức, chấm và thống kê
                chuyên đề.
              </span>
            </label>
            <p className="helper-text" id="consent-help">
              Thông tin không được dùng để đăng nhập Zalo hoặc liên kết tài khoản Zalo.
            </p>
            {fieldErrors.find((item) => item.fieldId === 'consent') && (
              <p className="field-error" id="consent-error">
                Bạn cần xác nhận trước khi tham gia.
              </p>
            )}

            <button
              type="submit"
              className="button button-primary button-wide"
              disabled={!isOpen || starting || departments.length === 0}
            >
              {starting ? 'Đang đăng ký…' : 'Xác nhận và bắt đầu'}{' '}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
