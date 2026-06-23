import PropTypes from 'prop-types';
import clsx from 'clsx';
import { LoadingSpinner } from './LoadingSpinner';

const variantMap = {
  primary:
    'bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-lg hover:shadow-xl motion-safe:hover:-translate-y-0.5 focus-visible:shadow-glow',
  secondary:
    'bg-surface-raised border border-border text-foreground hover:bg-surface-raised/80 motion-safe:hover:-translate-y-0.5',
  ghost:
    'text-foreground hover:bg-surface-raised',
};

const sizeMap = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-6 py-3 text-base gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  children,
  className,
  ...rest
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={clsx(
        'inline-flex items-center justify-center font-semibold rounded-pill',
        'motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        variantMap[variant],
        sizeMap[size],
        isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
        className
      )}
      {...rest}
    >
      {loading && <LoadingSpinner size="sm" className="shrink-0" />}
      {children}
    </button>
  );
}

Button.propTypes = {
  variant: PropTypes.oneOf(['primary', 'secondary', 'ghost']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  loading: PropTypes.bool,
  disabled: PropTypes.bool,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};
