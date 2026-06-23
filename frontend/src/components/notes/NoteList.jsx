import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useQuery } from '@tanstack/react-query';
import { getNotes } from '../../api/notes';
import useNoteStore from '../../stores/noteStore';
import { NoteCard } from './NoteCard';
import { Skeleton } from '../ui/Skeleton';
import { EmptyState } from '../ui/EmptyState';
import { Button } from '../ui/Button';

const PAGE_SIZE = 20;

/**
 * Note list with search/filter, pagination, and loading/error/empty states.
 */
export function NoteList({ onSelectNote }) {
  const searchQuery = useNoteStore((s) => s.searchQuery);
  const selectedTag = useNoteStore((s) => s.selectedTag);
  const selectedNoteId = useNoteStore((s) => s.selectedNoteId);

  const [offset, setOffset] = useState(0);

  /* Reset offset when filters change */
  const queryKey = ['notes', { q: searchQuery, tag: selectedTag, limit: PAGE_SIZE, offset }];

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey,
    queryFn: () =>
      getNotes({
        q: searchQuery || undefined,
        tag: selectedTag || undefined,
        limit: PAGE_SIZE,
        offset,
      }),
    keepPreviousData: true,
  });

  const notes = data?.items ?? [];
  const total = data?.total ?? 0;
  const hasMore = offset + PAGE_SIZE < total;

  const handleLoadMore = useCallback(() => {
    setOffset((prev) => prev + PAGE_SIZE);
  }, []);

  /* Loading skeleton */
  if (isLoading && notes.length === 0) {
    return (
      <div className="flex flex-col gap-3 p-2" aria-busy="true" aria-label="Loading notes">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-2xl border border-border bg-surface p-4">
            <Skeleton className="mb-2 h-4 w-3/4" />
            <Skeleton className="mb-3 h-3 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-5 w-12 rounded-pill" />
              <Skeleton className="h-5 w-16 rounded-pill" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  /* Error state */
  if (isError) {
    return (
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
        title="Failed to load notes"
        description={error?.message || 'Something went wrong. Please try again.'}
        action="Retry"
        onAction={() => refetch()}
      />
    );
  }

  /* Empty state */
  if (notes.length === 0) {
    const isFiltered = Boolean(searchQuery || selectedTag);
    return (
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
        title={isFiltered ? 'No matching notes' : 'No notes yet'}
        description={
          isFiltered
            ? 'Try adjusting your search or filter.'
            : 'Create your first note to get started.'
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-2 p-2">
      {notes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          isSelected={note.id === selectedNoteId}
          onClick={() => onSelectNote(note.id)}
        />
      ))}

      {/* Load more */}
      {hasMore && (
        <div className="flex justify-center pt-2 pb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLoadMore}
            loading={isLoading}
          >
            Load more
          </Button>
        </div>
      )}

      {/* Total count */}
      <p className="text-center text-xs text-foreground-muted pb-2">
        Showing {Math.min(offset + PAGE_SIZE, total)} of {total} notes
      </p>
    </div>
  );
}

NoteList.propTypes = {
  onSelectNote: PropTypes.func.isRequired,
};
