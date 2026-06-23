import { useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import useNoteStore from '../../stores/noteStore';

/**
 * Three-pane layout: Header + Sidebar + main content + optional right panel.
 * Manages sidebar open state from noteStore.
 */
export function Layout({ children, rightPanel }) {
  const sidebarOpen = useNoteStore((s) => s.sidebarOpen);
  const toggleSidebar = useNoteStore((s) => s.toggleSidebar);
  const setSelectedNoteId = useNoteStore((s) => s.setSelectedNoteId);

  const handleCloseSidebar = useCallback(() => {
    if (sidebarOpen) {
      toggleSidebar();
    }
  }, [sidebarOpen, toggleSidebar]);

  const handleToggleSidebar = useCallback(() => {
    toggleSidebar();
  }, [toggleSidebar]);

  const handleSelectNote = useCallback(
    (noteId) => {
      setSelectedNoteId(noteId);
    },
    [setSelectedNoteId]
  );

  const handleNewNote = useCallback(() => {
    setSelectedNoteId(null);
  }, [setSelectedNoteId]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky header */}
      <Header onToggleSidebar={handleToggleSidebar} />

      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={handleCloseSidebar}
        notes={[]}
        pinnedNotes={[]}
        onSelectNote={handleSelectNote}
        onNewNote={handleNewNote}
      />

      {/* Main content area */}
      <div
        className={clsx(
          'pt-16 min-h-screen',
          'motion-safe:transition-all motion-safe:duration-300',
          sidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
        )}
      >
        <div
          className={clsx(
            'flex flex-col lg:flex-row',
            'min-h-[calc(100vh-4rem)]'
          )}
        >
          {/* Main content */}
          <main className="flex-1 w-full">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </div>
          </main>

          {/* Optional right panel (backlinks) */}
          {rightPanel && (
            <aside
              className={clsx(
                'w-full lg:w-72 xl:w-80 shrink-0',
                'border-t lg:border-t-0 lg:border-l border-border',
                'bg-surface/50'
              )}
              aria-label="Backlinks panel"
            >
              <div className="sticky top-16 p-4 max-h-[calc(100vh-4rem)] overflow-y-auto">
                {rightPanel}
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
  rightPanel: PropTypes.node,
};

Layout.defaultProps = {
  rightPanel: null,
};
