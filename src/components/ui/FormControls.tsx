import React, { useId } from 'react';
import { classNames } from './classNames';

interface FieldFrameProps {
  id: string;
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  children: (describedBy: string | undefined) => React.ReactNode;
}

const FieldFrame: React.FC<FieldFrameProps> = ({
  children,
  error,
  helperText,
  id,
  label,
  required,
}) => {
  const descriptionId = error ? `${id}-error` : helperText ? `${id}-helper` : undefined;

  return (
    <div className={classNames('app-field', error && 'app-field--error')}>
      <label className="app-field__label" htmlFor={id}>
        {label}
        {required && (
          <span className="app-field__required" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children(descriptionId)}
      {error ? (
        <span
          id={descriptionId}
          className="app-field__message app-field__message--error"
          role="alert"
        >
          {error}
        </span>
      ) : (
        helperText && (
          <span id={descriptionId} className="app-field__message">
            {helperText}
          </span>
        )
      )}
    </div>
  );
};

interface CommonFieldProps {
  label: string;
  helperText?: string;
  error?: string;
}

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'children'>, CommonFieldProps {}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  ({ className, error, helperText, id: providedId, label, required, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;

    return (
      <FieldFrame id={id} label={label} required={required} helperText={helperText} error={error}>
        {(describedBy) => (
          <input
            {...props}
            ref={ref}
            id={id}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={classNames('app-field__control', className)}
          />
        )}
      </FieldFrame>
    );
  }
);

TextField.displayName = 'TextField';

export interface TextAreaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, CommonFieldProps {}

export const TextAreaField = React.forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ className, error, helperText, id: providedId, label, required, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;

    return (
      <FieldFrame id={id} label={label} required={required} helperText={helperText} error={error}>
        {(describedBy) => (
          <textarea
            {...props}
            ref={ref}
            id={id}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={classNames('app-field__control', 'app-field__textarea', className)}
          />
        )}
      </FieldFrame>
    );
  }
);

TextAreaField.displayName = 'TextAreaField';

export interface SelectFieldProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>, CommonFieldProps {
  children: React.ReactNode;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ children, className, error, helperText, id: providedId, label, required, ...props }, ref) => {
    const generatedId = useId();
    const id = providedId ?? generatedId;

    return (
      <FieldFrame id={id} label={label} required={required} helperText={helperText} error={error}>
        {(describedBy) => (
          <select
            {...props}
            ref={ref}
            id={id}
            required={required}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={classNames('app-field__control', 'app-field__select', className)}
          >
            {children}
          </select>
        )}
      </FieldFrame>
    );
  }
);

SelectField.displayName = 'SelectField';
