import PropTypes from 'prop-types';
import clsx from 'clsx';

const variantMap = {
  success: 'bg-success/15 text-success ring-success/30',
  warning: 'bg-warning/15 text-warning ring-warning/30',
  error: 'bg-error/15 text-error ring-error/30',
  info: 'bg-info/15 text-info ring-info/30',
  default: 'bg-surface-raised text-foreground-muted ring-border',
};

export function StatusBadge({ variant = 'default', children }) {
  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        variantMap[variant]
      )}
    >
      {children}
    </span>
  );
}

StatusBadge.propTypes = {
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'default']),
  children: PropTypes.node.isRequired,
};
