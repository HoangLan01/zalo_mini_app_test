import React from 'react';
import { classNames } from './classNames';

interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  id?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ action, description, id, title }) => (
  <div className="app-section-header">
    <div className="app-section-header__copy">
      <h2 className="app-section-header__title" id={id}>
        {title}
      </h2>
      {description && <p className="app-section-header__description">{description}</p>}
    </div>
    {action && <div className="app-section-header__action">{action}</div>}
  </div>
);

export interface AccordionItem {
  id: string;
  title: string;
  content: React.ReactNode;
  icon?: React.ReactNode;
}

interface AccordionGroupProps {
  items: readonly AccordionItem[];
  expandedIds: readonly string[];
  onToggle: (id: string) => void;
  label: string;
}

export const AccordionGroup: React.FC<AccordionGroupProps> = ({
  expandedIds,
  items,
  label,
  onToggle,
}) => (
  <div className="app-accordion" aria-label={label}>
    {items.map((item) => {
      const expanded = expandedIds.includes(item.id);
      const triggerId = `${item.id}-trigger`;
      const panelId = `${item.id}-panel`;
      return (
        <section className="app-accordion__item" key={item.id}>
          <h3 className="app-accordion__heading">
            <button
              id={triggerId}
              type="button"
              className="app-accordion__trigger"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => onToggle(item.id)}
            >
              {item.icon && (
                <span className="app-accordion__icon" aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span>{item.title}</span>
              <svg className="app-accordion__chevron" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </h3>
          <div
            id={panelId}
            role="region"
            aria-labelledby={triggerId}
            className="app-accordion__panel"
            hidden={!expanded}
          >
            {item.content}
          </div>
        </section>
      );
    })}
  </div>
);

interface ShortcutTileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: React.ReactNode;
  description?: string;
}

export const ShortcutTile: React.FC<ShortcutTileProps> = ({
  className,
  description,
  icon,
  label,
  type = 'button',
  ...props
}) => (
  <button {...props} type={type} className={classNames('app-shortcut-tile', className)}>
    <span className="app-shortcut-tile__icon" aria-hidden="true">
      {icon}
    </span>
    <span className="app-shortcut-tile__label">{label}</span>
    {description && <span className="app-shortcut-tile__description">{description}</span>}
  </button>
);

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentOption<T>[];
  onChange: (value: T) => void;
}

export const SegmentedControl = <T extends string>({
  label,
  onChange,
  options,
  value,
}: SegmentedControlProps<T>) => (
  <div className="app-segmented" role="group" aria-label={label}>
    {options.map((option) => (
      <button
        type="button"
        className="app-segmented__item"
        aria-pressed={option.value === value}
        disabled={option.disabled}
        onClick={() => onChange(option.value)}
        key={option.value}
      >
        {option.label}
      </button>
    ))}
  </div>
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  tone = 'neutral',
  ...props
}) => (
  <span {...props} className={classNames('app-badge', `app-badge--${tone}`, className)}>
    {children}
  </span>
);

interface ListRowProps {
  title: string;
  description?: string;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}

export const ListRow: React.FC<ListRowProps> = ({
  ariaLabel,
  description,
  leading,
  onClick,
  title,
  trailing,
}) => {
  const content = (
    <>
      {leading && (
        <span className="app-list-row__leading" aria-hidden="true">
          {leading}
        </span>
      )}
      <span className="app-list-row__body">
        <span className="app-list-row__title">{title}</span>
        {description && <span className="app-list-row__description">{description}</span>}
      </span>
      {trailing && (
        <span className="app-list-row__trailing" aria-hidden="true">
          {trailing}
        </span>
      )}
    </>
  );

  return onClick ? (
    <button
      type="button"
      className="app-list-row app-list-row--interactive"
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  ) : (
    <div className="app-list-row">{content}</div>
  );
};
