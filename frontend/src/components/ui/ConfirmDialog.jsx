import PropTypes from 'prop-types';
import { Modal } from './Modal';
import { Button } from './Button';

export function ConfirmDialog({
  open,
  onOpenChange,
  title = 'Confirm',
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  variant = 'default',
}) {
  const handleConfirm = () => {
    onConfirm?.();
    onOpenChange?.(false);
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange} title={title}>
      {message && (
        <p className="text-sm text-foreground-muted mb-6">{message}</p>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onOpenChange?.(false)}
        >
          Cancel
        </Button>
        <Button
          variant={variant === 'danger' ? 'primary' : 'primary'}
          size="sm"
          className={
            variant === 'danger'
              ? 'from-error to-error hover:from-red-600 hover:to-red-600'
              : undefined
          }
          onClick={handleConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

ConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onOpenChange: PropTypes.func.isRequired,
  title: PropTypes.string,
  message: PropTypes.string,
  confirmLabel: PropTypes.string,
  onConfirm: PropTypes.func.isRequired,
  variant: PropTypes.oneOf(['default', 'danger']),
};
