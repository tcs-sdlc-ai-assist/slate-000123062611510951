import { useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { NavLink } from 'react-router-dom';
import { Button } from '../ui/Button';

/**
 * Collapsible sidebar with pinned/recent notes and navigation links.
 * Desktop: fixed left panel. Mobile: off-canvas drawer with overlay.
 */
export function Sidebar({
  isOpen,
  onClose,
  notes,
  pinnedNotes,
  onSelectNote,
  onNewNote,
}) {
  const sidebarRef = useRef(null);

  /* Close on Escape key */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  /* Lock body scroll on mobile when open */
  useEffect(() => {
    const isMobile = window.innerWidth < 1024;
    if (isOpen && isMobile) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleNoteClick = useCallback(
    (noteId) => {
      onSelectNote(noteId);
      /* Close sidebar on mobile after selecting */
      if (window.innerWidth < 1024) {
        onClose();
      }
    },
    [onSelectNote, onClose]
  );

  const handleNewNote = useCallback(() => {
    onNewNote();
    if (window.innerWidth < 1024) {
      onClose();
    }
  }, [onNewNote, onClose]);

  const navLinkClasses = ({ isActive }) =>
    clsx(
      'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium',
      'motion-safe:transition-colors motion-safe:duration-150',
      isActive
        ? 'bg-primary-500/15 text-primary-400'
        : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised'
    );

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* New Note button */}
      <div className="p-4 pt-2">
        <Button
          variant="primary"
          size="md"
          className="w-full"
          onClick={handleNewNote}
        >
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Note
        </Button>
      </div>

      {/* Navigation links */}
      <nav className="px-3 mb-4" aria-label="Main navigation">
        <NavLink to="/" end className={navLinkClasses}>
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          All Notes
        </NavLink>
        <NavLink to="/graph" className={navLinkClasses}>
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="2" />
            <circle cx="6" cy="6" r="2" />
            <circle cx="18" cy="6" r="2" />
            <circle cx="6" cy="18" r="2" />
            <circle cx="18" cy="18" r="2" />
            <line x1="8" y1="8" x2="10" y2="10" />
            <line x1="14" y1="10" x2="16" y2="8" />
            <line x1="8" y1="16" x2="10" y2="14" />
            <line x1="14" y1="14" x2="16" y2="16" />
          </svg>
          Graph View
        </NavLink>
      </nav>

      {/* Scrollable notes sections */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {/* Pinned notes */}
        {pinnedNotes.length > 0 && (
          <div className="mb-4">
            <h3 className="flex items-center gap-2 px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              <svg
                className="h-3.5 w-3.5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="12" y1="17" x2="12" y2="22" />
                <path d="M5 17h14v-1.76a2 2 0 00-1.11-1.79l-1.78-.9A2 2 0 0115 10.76V6h1a2 2 0 000-4H8a2 2 0 000 4h1v4.76a2 2 0 01-1.11 1.79l-1.78.9A2 2 0 005 15.24V17z" />
              </svg>
              Pinned
            </h3>
            <ul className="space-y-0.5">
              {pinnedNotes.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => handleNoteClick(note.id)}
                    className={clsx(
                      'w-full text-left rounded-lg px-3 py-1.5 text-sm truncate',
                      'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
                      'motion-safe:transition-colors motion-safe:duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    )}
                    title={note.title}
                  >
                    {note.title || 'Untitled'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recent notes */}
        {notes.length > 0 && (
          <div>
            <h3 className="flex items-center gap-2 px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
              <svg
                className="h-3.5 w-3.5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Recent
            </h3>
            <ul className="space-y-0.5">
              {notes.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    onClick={() => handleNoteClick(note.id)}
                    className={clsx(
                      'w-full text-left rounded-lg px-3 py-1.5 text-sm truncate',
                      'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
                      'motion-safe:transition-colors motion-safe:duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                    )}
                    title={note.title}
                  >
                    {note.title || 'Untitled'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={clsx(
          'fixed inset-0 z-40 bg-black/50 lg:hidden',
          'motion-safe:transition-opacity motion-safe:duration-300',
          isOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        ref={sidebarRef}
        className={clsx(
          /* Shared base */
          'fixed top-16 bottom-0 left-0 z-40',
          'bg-surface border-r border-border',
          'motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out',
          'flex flex-col',
          /* Mobile: slide-in drawer */
          'lg:z-30',
          isOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden'
        )}
        aria-label="Sidebar navigation"
      >
        {sidebarContent}
      </aside>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  notes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
    })
  ),
  pinnedNotes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
    })
  ),
  onSelectNote: PropTypes.func.isRequired,
  onNewNote: PropTypes.func.isRequired,
};

Sidebar.defaultProps = {
  notes: [],
  pinnedNotes: [],
};
