import { useState, useCallback, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateNote } from '../../api/notes';
import { TagInput } from '../notes/TagInput';
import { Block } from './Block';
import { Button } from '../ui/Button';
import { LoadingSpinner } from '../ui/LoadingSpinner';

const DEBOUNCE_MS = 1000;

/**
 * Create a default empty block.
 * @returns {{ type: string, text: string }}
 */
function createBlock() {
  return { type: 'text', text: '' };
}

/**
 * Highlight [[wiki-links]] in a text string.
 * @param {string} text
 * @returns {(string|JSX.Element)[]}
 */
function highlightWikiLinks(text) {
  const parts = [];
  const regex = /\[\[([^\]]+)\]\]/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    parts.push(
      <span
        key={match.index}
        className="rounded bg-primary-500/15 px-1 text-primary-400 font-medium"
      >
        [[{match[1]}]]
      </span>,
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

/**
 * Block-based note editor with auto-save.
 */
export function BlockEditor({ noteId, note }) {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState(note?.title ?? '');
  const [blocks, setBlocks] = useState(note?.blocks?.length ? note.blocks : [createBlock()]);
  const [tags, setTags] = useState(note?.tags ?? []);
  const [pinned, setPinned] = useState(note?.pinned ?? false);

  /* Sync state when note prop changes (e.g. navigating to a different note) */
  useEffect(() => {
    if (note) {
      setTitle(note.title ?? '');
      setBlocks(note.blocks?.length ? note.blocks : [createBlock()]);
      setTags(note.tags ?? []);
      setPinned(note.pinned ?? false);
    }
  }, [note]);

  /* Auto-save mutation */
  const saveMutation = useMutation({
    mutationFn: (data) => updateNote(noteId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['note', noteId] });
    },
  });

  /* Debounced auto-save */
  const debounceRef = useRef(null);

  const triggerSave = useCallback(
    (payload) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        saveMutation.mutate(payload);
      }, DEBOUNCE_MS);
    },
    [saveMutation],
  );

  /* Cleanup debounce on unmount */
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  /* Change handlers that trigger auto-save */
  const handleTitleChange = useCallback(
    (e) => {
      const newTitle = e.target.value;
      setTitle(newTitle);
      triggerSave({ title: newTitle, blocks, tags, pinned });
    },
    [blocks, tags, pinned, triggerSave],
  );

  const handleBlockChange = useCallback(
    (index, updatedBlock) => {
      const newBlocks = blocks.map((b, i) => (i === index ? updatedBlock : b));
      setBlocks(newBlocks);
      triggerSave({ title, blocks: newBlocks, tags, pinned });
    },
    [blocks, title, tags, pinned, triggerSave],
  );

  const handleAddBlock = useCallback(() => {
    const newBlocks = [...blocks, createBlock()];
    setBlocks(newBlocks);
    triggerSave({ title, blocks: newBlocks, tags, pinned });
  }, [blocks, title, tags, pinned, triggerSave]);

  const handleDeleteBlock = useCallback(
    (index) => {
      if (blocks.length <= 1) return;
      const newBlocks = blocks.filter((_, i) => i !== index);
      setBlocks(newBlocks);
      triggerSave({ title, blocks: newBlocks, tags, pinned });
    },
    [blocks, title, tags, pinned, triggerSave],
  );

  const handleMoveUp = useCallback(
    (index) => {
      if (index === 0) return;
      const newBlocks = [...blocks];
      [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];
      setBlocks(newBlocks);
      triggerSave({ title, blocks: newBlocks, tags, pinned });
    },
    [blocks, title, tags, pinned, triggerSave],
  );

  const handleMoveDown = useCallback(
    (index) => {
      if (index >= blocks.length - 1) return;
      const newBlocks = [...blocks];
      [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];
      setBlocks(newBlocks);
      triggerSave({ title, blocks: newBlocks, tags, pinned });
    },
    [blocks, title, tags, pinned, triggerSave],
  );

  const handleTagsChange = useCallback(
    (newTags) => {
      setTags(newTags);
      triggerSave({ title, blocks, tags: newTags, pinned });
    },
    [title, blocks, pinned, triggerSave],
  );

  const handleTogglePin = useCallback(() => {
    const newPinned = !pinned;
    setPinned(newPinned);
    triggerSave({ title, blocks, tags, pinned: newPinned });
  }, [pinned, title, blocks, tags, triggerSave]);

  return (
    <div className="flex flex-col gap-4">
      {/* Header row: title + save indicator + pin */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled note"
          className={clsx(
            'flex-1 border-none bg-transparent text-2xl font-bold text-foreground',
            'placeholder:text-foreground-muted focus:outline-none focus:ring-0',
          )}
          aria-label="Note title"
        />

        <div className="flex items-center gap-2">
          {saveMutation.isPending && (
            <span className="flex items-center gap-1 text-xs text-foreground-muted">
              <LoadingSpinner size="sm" />
              Saving…
            </span>
          )}
          {saveMutation.isError && (
            <span className="text-xs text-error" role="alert">
              Save failed
            </span>
          )}

          {/* Pin toggle */}
          <button
            type="button"
            onClick={handleTogglePin}
            className={clsx(
              'inline-flex items-center justify-center rounded-lg p-2',
              'motion-safe:transition-colors motion-safe:duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              pinned
                ? 'text-primary-400 bg-primary-500/15'
                : 'text-foreground-muted hover:text-foreground hover:bg-surface-raised',
            )}
            aria-label={pinned ? 'Unpin note' : 'Pin note'}
            aria-pressed={pinned}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill={pinned ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth={1.75}
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 3l-4 4-4-1-3 3 5 5-4 4h2l3-3 5 5 3-3-1-4 4-4-6-6z"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Tags */}
      <div className="rounded-xl border border-border bg-surface p-3">
        <TagInput tags={tags} onChange={handleTagsChange} />
      </div>

      {/* Blocks */}
      <div className="flex flex-col gap-1">
        {blocks.map((block, index) => (
          <Block
            key={index}
            block={block}
            onChange={(updated) => handleBlockChange(index, updated)}
            onDelete={() => handleDeleteBlock(index)}
            onMoveUp={() => handleMoveUp(index)}
            onMoveDown={() => handleMoveDown(index)}
            isFirst={index === 0}
            isLast={index === blocks.length - 1}
          />
        ))}
      </div>

      {/* Add block button */}
      <Button variant="ghost" size="sm" onClick={handleAddBlock} className="self-start">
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
        Add block
      </Button>
    </div>
  );
}

BlockEditor.propTypes = {
  noteId: PropTypes.string.isRequired,
  note: PropTypes.shape({
    title: PropTypes.string,
    blocks: PropTypes.arrayOf(
      PropTypes.shape({
        type: PropTypes.string.isRequired,
        text: PropTypes.string.isRequired,
      }),
    ),
    tags: PropTypes.arrayOf(PropTypes.string),
    links: PropTypes.arrayOf(PropTypes.string),
    pinned: PropTypes.bool,
  }),
};
