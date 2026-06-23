import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useQuery } from '@tanstack/react-query';
import { getBacklinks } from '../../api/notes';
import { Skeleton } from '../ui/Skeleton';
import { StatusBadge } from '../ui/StatusBadge';

/**
 * Panel showing notes that link to the current note.
 */
export function BacklinksPanel({ noteId, onSelectNote }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['backlinks', noteId],
    queryFn: () => getBacklinks(noteId),
    enabled: Boolean(noteId),
  });

  const backlinks = data ?? [];

  return (
    <div className="flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold text-foreground">Backlinks</h3>
        {!isLoading && (
          <StatusBadge variant="default">{backlinks.length}</StatusBadge>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex flex-col gap-2" aria-busy="true" aria-label="Loading backlinks">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full rounded-lg" />
          ))}
        </div>
      )}

      {/* Error */}
      {isError && (
        <div className="flex flex-col items-center gap-2 py-4">
          <p className="text-xs text-error" role="alert">
            Failed to load backlinks
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs text-primary-400 hover:text-primary-300 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !isError && backlinks.length === 0 && (
        <p className="py-4 text-center text-xs text-foreground-muted">
          No backlinks yet
        </p>
      )}

      {/* Backlink list */}
      {!isLoading && !isError && backlinks.length > 0 && (
        <ul className="flex flex-col gap-1" role="list">
          {backlinks.map((link) => (
            <li key={link.id}>
              <button
                type="button"
                onClick={() => onSelectNote?.(link.id)}
                className={clsx(
                  'w-full text-left rounded-lg px-3 py-2 text-sm text-foreground',
                  'motion-safe:transition-colors motion-safe:duration-150',
                  'hover:bg-surface-raised',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                )}
              >
                <div className="flex items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.75}
                    className="h-4 w-4 shrink-0 text-primary-400"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.54a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L5.25 9.879"
                    />
                  </svg>
                  <span className="truncate">{link.title || 'Untitled'}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

BacklinksPanel.propTypes = {
  noteId: PropTypes.string.isRequired,
  onSelectNote: PropTypes.func,
};
