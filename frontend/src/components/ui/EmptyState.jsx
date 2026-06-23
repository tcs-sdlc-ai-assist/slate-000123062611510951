import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Button } from './Button';

export function EmptyState({ icon, title, description, action, onAction, className }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center justify-center text-center py-16 px-6',
        className
      )}
    >
      {icon && (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-raised text-foreground-muted">
          {icon}
        </div>
      )}

      {title && (
        <h3 className="text-lg font-semibold text-foreground mb-2">{title}</h3>
      )}

      {description && (
        <p className="text-sm text-foreground-muted max-w-sm mb-6">{description}</p>
      )}

      {action && onAction && (
        <Button variant="primary" size="md" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string,
  description: PropTypes.string,
  action: PropTypes.string,
  onAction: PropTypes.func,
  className: PropTypes.string,
};
