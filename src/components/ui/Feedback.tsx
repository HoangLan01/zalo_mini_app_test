import React, { useEffect, useId, useRef } from 'react';
import { AppButton } from './Button';
import { classNames } from './classNames';

interface ModalProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
  closeLabel?: string;
}

export const Modal: React.FC<ModalProps> = ({
  children,
  closeLabel = 'Đóng',
  footer,
  onClose,
  open,
  title,
}) => {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div
      className="app-modal"
      role="presentation"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        className="app-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="app-modal__header">
          <h2 id={titleId} className="app-modal__title">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            className="app-modal__close"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        <div className="app-modal__body">{children}</div>
        {footer && <footer className="app-modal__footer">{footer}</footer>}
      </section>
    </div>
  );
};

interface StateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  illustration?: React.ReactNode;
}

export const EmptyState: React.FC<StateProps> = ({ action, description, illustration, title }) => (
  <div className="app-state app-state--empty">
    {illustration && (
      <div className="app-state__illustration" aria-hidden="true">
        {illustration}
      </div>
    )}
    <h2 className="app-state__title">{title}</h2>
    {description && <p className="app-state__description">{description}</p>}
    {action && <div className="app-state__action">{action}</div>}
  </div>
);

interface ErrorStateProps extends StateProps {
  onRetry?: () => void;
  retryLabel?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  action,
  description,
  illustration,
  onRetry,
  retryLabel = 'Thử lại',
  title,
}) => (
  <div className="app-state app-state--error" role="alert">
    {illustration && (
      <div className="app-state__illustration" aria-hidden="true">
        {illustration}
      </div>
    )}
    <h2 className="app-state__title">{title}</h2>
    {description && <p className="app-state__description">{description}</p>}
    {(action || onRetry) && (
      <div className="app-state__action">
        {action ?? <AppButton onClick={onRetry}>{retryLabel}</AppButton>}
      </div>
    )}
  </div>
);

interface LoadingStateProps {
  label?: string;
  rows?: number;
}

export const LoadingState: React.FC<LoadingStateProps> = ({ label = 'Đang tải', rows = 3 }) => (
  <div className="app-loading-state" role="status" aria-label={label}>
    <span className="app-visually-hidden">{label}</span>
    {Array.from({ length: rows }, (_, index) => (
      <span className="app-skeleton" aria-hidden="true" key={index} />
    ))}
  </div>
);

interface ToastProps {
  children: React.ReactNode;
  tone?: 'default' | 'success' | 'error';
  assertive?: boolean;
  action?: React.ReactNode;
}

export const Toast: React.FC<ToastProps> = ({
  action,
  assertive = false,
  children,
  tone = 'default',
}) => (
  <div
    className={classNames('app-toast', `app-toast--${tone}`)}
    role={assertive ? 'alert' : 'status'}
    aria-live={assertive ? 'assertive' : 'polite'}
  >
    <span className="app-toast__message">{children}</span>
    {action && <span className="app-toast__action">{action}</span>}
  </div>
);
