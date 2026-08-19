import React from 'react';
import { classNames } from './classNames';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AppButtonVariant;
  loading?: boolean;
  loadingLabel?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  (
    {
      children,
      className,
      disabled,
      fullWidth = false,
      leadingIcon,
      loading = false,
      loadingLabel = 'Đang xử lý',
      trailingIcon,
      type = 'button',
      variant = 'primary',
      ...props
    },
    ref
  ) => (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      aria-label={loading ? loadingLabel : props['aria-label']}
      className={classNames(
        'app-control-button',
        `app-control-button--${variant}`,
        fullWidth && 'app-control-button--full',
        className
      )}
    >
      {leadingIcon && (
        <span
          className={classNames(
            'app-control-button__icon',
            loading && 'app-control-button__content--loading'
          )}
          aria-hidden="true"
        >
          {leadingIcon}
        </span>
      )}
      <span
        className={classNames(
          'app-control-button__label',
          loading && 'app-control-button__content--loading'
        )}
      >
        {children}
      </span>
      {trailingIcon && (
        <span
          className={classNames(
            'app-control-button__icon',
            loading && 'app-control-button__content--loading'
          )}
          aria-hidden="true"
        >
          {trailingIcon}
        </span>
      )}
      {loading && <span className="app-control-button__spinner" aria-hidden="true" />}
    </button>
  )
);

AppButton.displayName = 'AppButton';

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: React.ReactNode;
  variant?: 'default' | 'inverse' | 'danger';
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, icon, label, type = 'button', variant = 'default', ...props }, ref) => (
    <button
      {...props}
      ref={ref}
      type={type}
      aria-label={label}
      className={classNames('app-icon-button', `app-icon-button--${variant}`, className)}
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  )
);

IconButton.displayName = 'IconButton';
