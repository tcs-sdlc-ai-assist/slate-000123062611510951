import PropTypes from 'prop-types';
import clsx from 'clsx';

export function FormField({ label, id, error, required = false, children, className }) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={clsx('flex flex-col gap-1.5', className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="ml-1 text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <div
        className={clsx(
          '[&>input]:w-full [&>textarea]:w-full [&>select]:w-full',
          '[&>input]:bg-surface-raised [&>textarea]:bg-surface-raised [&>select]:bg-surface-raised',
          '[&>input]:border [&>textarea]:border [&>select]:border',
          '[&>input]:border-border [&>textarea]:border-border [&>select]:border-border',
          '[&>input]:rounded-xl [&>textarea]:rounded-xl [&>select]:rounded-xl',
          '[&>input]:px-3 [&>input]:py-2 [&>textarea]:px-3 [&>textarea]:py-2 [&>select]:px-3 [&>select]:py-2',
          '[&>input]:text-foreground [&>textarea]:text-foreground [&>select]:text-foreground',
          '[&>input]:placeholder:text-foreground-muted [&>textarea]:placeholder:text-foreground-muted',
          'motion-safe:[&>input]:transition-all motion-safe:[&>textarea]:transition-all motion-safe:[&>select]:transition-all',
          'motion-safe:[&>input]:duration-200 motion-safe:[&>textarea]:duration-200 motion-safe:[&>select]:duration-200',
          '[&>input:focus]:ring-2 [&>input:focus]:ring-primary-500/50 [&>input:focus]:border-primary-500',
          '[&>textarea:focus]:ring-2 [&>textarea:focus]:ring-primary-500/50 [&>textarea:focus]:border-primary-500',
          '[&>select:focus]:ring-2 [&>select:focus]:ring-primary-500/50 [&>select:focus]:border-primary-500',
          '[&>input:focus]:outline-none [&>textarea:focus]:outline-none [&>select:focus]:outline-none',
          error && '[&>input]:border-error [&>textarea]:border-error [&>select]:border-error'
        )}
      >
        {typeof children === 'function'
          ? children({
              id,
              'aria-required': required || undefined,
              'aria-invalid': error ? true : undefined,
              'aria-describedby': errorId,
            })
          : children}
      </div>

      {error && (
        <span
          id={errorId}
          role="alert"
          className="text-xs text-error"
        >
          {error}
        </span>
      )}
    </div>
  );
}

FormField.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string.isRequired,
  error: PropTypes.string,
  required: PropTypes.bool,
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]).isRequired,
  className: PropTypes.string,
};
