import PropTypes from 'prop-types';
import clsx from 'clsx';

export function Card({ children, className, hoverable = false, glass = false }) {
  return (
    <div
      className={clsx(
        'rounded-2xl border border-border shadow',
        glass
          ? 'bg-surface/70 backdrop-blur-xl'
          : 'bg-surface',
        hoverable &&
          'motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out hover:shadow-lg motion-safe:hover:-translate-y-0.5',
        className
      )}
    >
      {children}
    </div>
  );
}

Card.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  hoverable: PropTypes.bool,
  glass: PropTypes.bool,
};
