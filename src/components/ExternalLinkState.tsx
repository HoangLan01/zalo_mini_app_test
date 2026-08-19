import React from 'react';
import { AppButton, AppCard, AppShell } from './ui';
import PageHeader from './PageHeader';

interface ExternalLinkStateProps {
  title: string;
  loading: boolean;
  loadingMessage: string;
  description: string;
  actionLabel: string;
  onOpen: () => void;
}

const ExternalIcon = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true">
    <rect x="10" y="16" width="38" height="38" rx="9" />
    <path d="M33 10h21v21M54 10 29 35" />
  </svg>
);

const ExternalLinkState: React.FC<ExternalLinkStateProps> = ({
  actionLabel,
  description,
  loading,
  loadingMessage,
  onOpen,
  title,
}) => (
  <AppShell
    header={<PageHeader title={title} />}
    reserveBottomNav={false}
    contentClassName="external-link-page"
  >
    <AppCard className="external-link-card">
      <div className="external-link-card__illustration">
        {loading ? (
          <span className="external-link-card__spinner" aria-hidden="true" />
        ) : (
          <ExternalIcon />
        )}
      </div>
      <div role={loading ? 'status' : undefined} aria-live={loading ? 'polite' : undefined}>
        <h1>{loading ? 'Đang mở liên kết' : 'Tiếp tục trên trang bên ngoài'}</h1>
        <p>{loading ? loadingMessage : description}</p>
      </div>
      {!loading && (
        <AppButton fullWidth variant="secondary" onClick={onOpen}>
          {actionLabel}
        </AppButton>
      )}
    </AppCard>
  </AppShell>
);

export default ExternalLinkState;
