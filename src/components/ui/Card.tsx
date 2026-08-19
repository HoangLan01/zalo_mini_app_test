import React from 'react';
import { classNames } from './classNames';

export type AppCardVariant = 'base' | 'elevated' | 'metric' | 'media';

export interface AppCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AppCardVariant;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  className,
  variant = 'base',
  ...props
}) => (
  <div {...props} className={classNames('app-card', `app-card--${variant}`, className)}>
    {children}
  </div>
);

export interface InteractiveCardProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  className,
  description,
  icon,
  title,
  trailing,
  type = 'button',
  ...props
}) => (
  <button
    {...props}
    type={type}
    className={classNames('app-card', 'app-card--interactive', className)}
  >
    {icon && (
      <span className="app-card__icon" aria-hidden="true">
        {icon}
      </span>
    )}
    <span className="app-card__body">
      <span className="app-card__title">{title}</span>
      {description && <span className="app-card__description">{description}</span>}
    </span>
    {trailing && (
      <span className="app-card__trailing" aria-hidden="true">
        {trailing}
      </span>
    )}
  </button>
);
