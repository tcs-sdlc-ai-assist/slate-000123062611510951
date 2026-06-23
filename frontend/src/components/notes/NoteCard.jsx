import PropTypes from 'prop-types';
import clsx from 'clsx';
import { StatusBadge } from '../ui/StatusBadge';

/**
 * Format a date string as a relative time (e.g. "2h ago", "3d ago").
 * @param {string} dateStr
 * @returns {string}
 */
function relativeTime(dateStr) {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const seconds = Math.floor(diffMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'just now';
}

/**
 * Truncate text to a max length with ellipsis.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
function truncate(text, max = 120) {
  if (!text || text.length <= max) return text || '';
  return text.slice(0, max).trimEnd() + '…';
}

/**
 * Note card displayed in the note list.
 */
export function NoteCard({ note, isSelected, onClick }) {
  const preview = note.blocks?.[0]?.text ?? '';

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'w-full text-left rounded-2xl border p-4',
        'motion-safe:transition-all motion-safe:duration-200 motion-safe:ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        isSelected
          ? 'ring-2 ring-primary-500 bg-surface-raised border-primary-500/30 shadow-glow'
          : 'border-border bg-surface hover:bg-surface-raised hover:shadow-lg motion-safe:hover:-translate-y-0.5',
      )}
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="text-sm font-semibold text-foreground truncate">
          {note.title || 'Untitled'}
        </h3>

        {note.pinned && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-4 w-4 shrink-0 text-primary-400"
            aria-label="Pinned"
          >
            <path d="M16 3l-4 4-4-1-3 3 5 5-4 4h2l3-3 5 5 3-3-1-4 4-4-6-6z" />
          </svg>
        )}
      </div>

      {/* Preview */}
      {preview && (
        <p className="text-xs text-foreground-muted mb-2 line-clamp-2">
          {truncate(preview)}
        </p>
      )}

      {/* Tags + date */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {note.tags?.slice(0, 3).map((tag) => (
            <StatusBadge key={tag} variant="default">
              {tag}
            </StatusBadge>
          ))}
          {note.tags?.length > 3 && (
            <span className="text-xs text-foreground-muted">+{note.tags.length - 3}</span>
          )}
        </div>

        {note.updatedAt && (
          <time
            dateTime={note.updatedAt}
            className="shrink-0 text-xs text-foreground-muted"
          >
            {relativeTime(note.updatedAt)}
          </time>
        )}
      </div>
    </button>
  );
}

NoteCard.propTypes = {
  note: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string,
    blocks: PropTypes.arrayOf(
      PropTypes.shape({
        type: PropTypes.string,
        text: PropTypes.string,
      }),
    ),
    tags: PropTypes.arrayOf(PropTypes.string),
    pinned: PropTypes.bool,
    updatedAt: PropTypes.string,
  }).isRequired,
  isSelected: PropTypes.bool,
  onClick: PropTypes.func.isRequired,
};
