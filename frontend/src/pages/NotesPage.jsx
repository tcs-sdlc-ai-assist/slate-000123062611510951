import { useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getNote, createNote } from '../api/notes';
import useNoteStore from '../stores/noteStore';
import { Layout } from '../components/layout/Layout';
import { NoteList } from '../components/notes/NoteList';
import { BacklinksPanel } from '../components/notes/BacklinksPanel';
import { BlockEditor } from '../components/editor/BlockEditor';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/ToastProvider';

/**
 * Main notes page — sidebar with NoteList, main area with BlockEditor or EmptyState,
 * right panel with BacklinksPanel.
 */
export default function NotesPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  const selectedNoteId = useNoteStore((s) => s.selectedNoteId);
  const setSelectedNoteId = useNoteStore((s) => s.setSelectedNoteId);

  /* Fetch the selected note */
  const {
    data: selectedNote,
    isLoading: isNoteLoading,
    isError: isNoteError,
    error: noteError,
  } = useQuery({
    queryKey: ['note', selectedNoteId],
    queryFn: () => getNote(selectedNoteId),
    enabled: Boolean(selectedNoteId),
  });

  /* Create note mutation */
  const createNoteMutation = useMutation({
    mutationFn: () =>
      createNote({
        title: 'Untitled',
        blocks: [{ type: 'text', text: '' }],
        tags: [],
      }),
    onSuccess: (newNote) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setSelectedNoteId(newNote.id);
      addToast('Note created', 'success');
    },
    onError: (err) => {
      addToast(err?.message || 'Failed to create note', 'error');
    },
  });

  const handleSelectNote = useCallback(
    (noteId) => {
      setSelectedNoteId(noteId);
    },
    [setSelectedNoteId],
  );

  const handleCreateNote = useCallback(() => {
    createNoteMutation.mutate();
  }, [createNoteMutation]);

  /* Right panel — backlinks for the selected note */
  const rightPanel = selectedNoteId ? (
    <BacklinksPanel noteId={selectedNoteId} onSelectNote={handleSelectNote} />
  ) : null;

  /* Sidebar content — injected via Layout's sidebar slot (NoteList + create button) */
  const sidebarContent = (
    <div className="flex flex-col gap-3 p-3">
      <Button
        variant="primary"
        size="md"
        onClick={handleCreateNote}
        loading={createNoteMutation.isPending}
        className="w-full"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
        New note
      </Button>
      <NoteList onSelectNote={handleSelectNote} />
    </div>
  );

  /* Main content */
  let mainContent;

  if (!selectedNoteId) {
    mainContent = (
      <EmptyState
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className="h-8 w-8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
            />
          </svg>
        }
        title="Select a note"
        description="Choose a note from the sidebar or create a new one to get started."
        action="Create note"
        onAction={handleCreateNote}
      />
    );
  } else if (isNoteLoading) {
    mainContent = (
      <div className="flex h-64 items-center justify-center" aria-busy="true">
        <LoadingSpinner size="lg" />
      </div>
    );
  } else if (isNoteError) {
    mainContent = (
      <EmptyState
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            className="h-8 w-8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
            />
          </svg>
        }
        title="Failed to load note"
        description={noteError?.message || 'Something went wrong. Please try again.'}
        action="Retry"
        onAction={() =>
          queryClient.invalidateQueries({ queryKey: ['note', selectedNoteId] })
        }
      />
    );
  } else if (selectedNote) {
    mainContent = (
      <BlockEditor noteId={selectedNoteId} note={selectedNote} />
    );
  }

  return (
    <Layout rightPanel={rightPanel}>
      {/* Sidebar content rendered inside the main area on mobile, but the NoteList
          is also accessible via the Layout sidebar. We render the create button +
          NoteList here as the primary content when no note is selected on mobile. */}
      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-8rem)]">
        {/* Sidebar area (visible on mobile as inline, on desktop via Layout sidebar) */}
        <aside className="w-full shrink-0 border-b border-border lg:hidden">
          {sidebarContent}
        </aside>

        {/* Main editor / empty state */}
        <div className="flex-1">{mainContent}</div>
      </div>
    </Layout>
  );
}
