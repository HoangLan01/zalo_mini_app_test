import React from 'react';
import { Page, useNavigate } from 'zmp-ui';
import PageHeader from './PageHeader';
import { AppButton, AppShell, EmptyState } from './ui';

interface ComingSoonProps {
  title?: string;
}

const ComingSoon: React.FC<ComingSoonProps> = ({ title = 'Đang phát triển' }) => {
  const navigate = useNavigate();

  return (
    <Page className="app-empty-page">
      <AppShell header={<PageHeader title={title} />}>
        <EmptyState
          title={title}
          description="Tính năng này đang được xây dựng và sẽ sớm ra mắt. Cảm ơn sự kiên nhẫn của bạn."
          illustration={
            <svg width="112" height="112" viewBox="0 0 120 120" fill="none" aria-hidden="true">
              <circle cx="60" cy="60" r="56" fill="url(#coming-soon-grad)" opacity="0.1" />
              <circle cx="60" cy="60" r="40" fill="url(#coming-soon-grad)" opacity="0.08" />
              <g>
                <rect
                  x="35"
                  y="50"
                  width="50"
                  height="35"
                  rx="6"
                  fill="var(--color-primary)"
                  opacity="0.2"
                />
                <rect
                  x="40"
                  y="45"
                  width="40"
                  height="30"
                  rx="5"
                  fill="var(--color-primary)"
                  opacity="0.4"
                />
                <rect
                  x="45"
                  y="40"
                  width="30"
                  height="25"
                  rx="4"
                  fill="var(--color-primary)"
                  opacity="0.72"
                />
                <path d="M55 48L65 55L55 62V48Z" fill="var(--color-on-primary)" />
              </g>
              <circle cx="85" cy="30" r="4" fill="var(--color-secondary)" />
              <circle cx="30" cy="35" r="3" fill="var(--color-success)" />
              <circle cx="90" cy="70" r="3" fill="var(--color-error)" />
              <defs>
                <linearGradient id="coming-soon-grad" x1="0" y1="0" x2="120" y2="120">
                  <stop stopColor="var(--color-primary)" />
                  <stop offset="1" stopColor="var(--color-secondary)" />
                </linearGradient>
              </defs>
            </svg>
          }
          action={
            <AppButton variant="secondary" onClick={() => navigate(-1)}>
              Quay lại
            </AppButton>
          }
        />
      </AppShell>
    </Page>
  );
};

export default ComingSoon;
