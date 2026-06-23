import PropTypes from 'prop-types';
import clsx from 'clsx';

const variantMap = {
  text: 'h-4 w-full rounded-lg',
  circular: 'rounded-full',
  rectangular: 'rounded-2xl',
};

export function Skeleton({ className, variant = 'text' }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'skeleton',
        variantMap[variant],
        className
      )}
    />
  );
}

Skeleton.propTypes = {
  className: PropTypes.string,
  variant: PropTypes.oneOf(['text', 'circular', 'rectangular']),
};
