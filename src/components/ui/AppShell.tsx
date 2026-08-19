import React from 'react';
import { classNames } from './classNames';

interface AppShellProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  contentLabel?: string;
  reserveBottomNav?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  header,
  footer,
  className,
  contentClassName,
  contentLabel = 'Nội dung chính',
  reserveBottomNav = true,
}) => (
  <div
    className={classNames('app-shell', reserveBottomNav && 'app-shell--with-bottom-nav', className)}
  >
    {header}
    <main className={classNames('app-shell__content', contentClassName)} aria-label={contentLabel}>
      {children}
    </main>
    {footer}
  </div>
);
