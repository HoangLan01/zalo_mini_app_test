import { AlertTriangle, LoaderCircle, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Đang tải dữ liệu…' }: { label?: string }) {
  return (
    <div className="state-card" role="status" aria-live="polite">
      <LoaderCircle className="spin" size={28} aria-hidden="true" />
      <strong>{label}</strong>
    </div>
  );
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="state-card error-state" role="alert">
      <AlertTriangle size={30} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="button button-secondary" onClick={onRetry}>
          <RefreshCw size={18} aria-hidden="true" /> Thử lại
        </button>
      )}
    </div>
  );
}

export function ErrorSummary({
  errors,
  summaryRef,
}: {
  errors: Array<{ fieldId: string; message: string }>;
  summaryRef: React.RefObject<HTMLDivElement>;
}) {
  if (errors.length === 0) return null;
  return (
    <div
      className="error-summary"
      ref={summaryRef}
      tabIndex={-1}
      role="alert"
      aria-labelledby="error-title"
    >
      <strong id="error-title">Vui lòng kiểm tra lại thông tin</strong>
      <ul>
        {errors.map((error) => (
          <li key={`${error.fieldId}-${error.message}`}>
            <a href={`#${error.fieldId}`}>{error.message}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
