import { useCallback, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const BLOCK_TYPES = ['text', 'heading', 'list', 'code', 'quote'];

const typeLabels = {
  text: 'Text',
  heading: 'Heading',
  list: 'List',
  code: 'Code',
  quote: 'Quote',
};

const typeStyles = {
  heading: 'text-xl font-bold text-foreground',
  code: 'font-mono bg-surface-raised rounded-lg p-3 text-sm text-foreground',
  quote: 'border-l-4 border-primary-500 pl-4 italic text-foreground-muted',
  list: 'text-foreground',
  text: 'text-foreground',
};

/**
 * Single block renderer/editor.
 */
export function Block({ block, onChange, onDelete, onMoveUp, onMoveDown, isFirst, isLast }) {
  const editableRef = useRef(null);

  const handleInput = useCallback(
    (e) => {
      onChange({ ...block, text: e.currentTarget.textContent || '' });
    },
    [block, onChange],
  );

  const handleTextareaChange = useCallback(
    (e) => {
      onChange({ ...block, text: e.target.value });
    },
    [block, onChange],
  );

  const handleTypeChange = useCallback(
    (e) => {
      onChange({ ...block, type: e.target.value });
    },
    [block, onChange],
  );

  /* Sync contentEditable text when block.text changes externally */
  useEffect(() => {
    if (
      editableRef.current &&
      block.type !== 'code' &&
      editableRef.current.textContent !== block.text
    ) {
      editableRef.current.textContent = block.text;
    }
  }, [block.text, block.type]);

  const renderContent = () => {
    if (block.type === 'code') {
      return (
        <textarea
          value={block.text}
          onChange={handleTextareaChange}
          rows={Math.max(3, block.text.split('\n').length)}
          className={clsx(
            'w-full resize-y border-none bg-surface-raised text-foreground',
            typeStyles.code,
            'focus:outline-none focus:ring-0',
          )}
          spellCheck={false}
          aria-label="Code block"
        />
      );
    }

    const Tag = block.type === 'list' ? 'div' : 'div';

    return (
      <div className={clsx('relative', block.type === 'list' && 'flex items-start gap-2')}>
        {block.type === 'list' && (
          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden="true" />
        )}
        <Tag
          ref={editableRef}
          contentEditable
          suppressContentEditableWarning
          onInput={handleInput}
          className={clsx(
            'min-h-[1.5em] w-full outline-none',
            typeStyles[block.type],
          )}
          role="textbox"
          aria-label={`${typeLabels[block.type]} block`}
        />
      </div>
    );
  };

  return (
    <div
      className={clsx(
        'group relative rounded-xl border border-transparent p-3',
        'motion-safe:transition-colors motion-safe:duration-150',
        'hover:border-border hover:bg-surface-raised/40',
      )}
    >
      {renderContent()}

      {/* Block action toolbar */}
      <div
        className={clsx(
          'absolute -top-3 right-2 flex items-center gap-1 rounded-lg border border-border bg-surface px-1 py-0.5 shadow-lg',
          'opacity-0 group-hover:opacity-100 motion-safe:transition-opacity motion-safe:duration-150',
        )}
      >
        {/* Type selector */}
        <select
          value={block.type}
          onChange={handleTypeChange}
          className="h-6 rounded border-none bg-transparent px-1 text-xs text-foreground-muted focus:outline-none focus:ring-0"
          aria-label="Block type"
        >
          {BLOCK_TYPES.map((t) => (
            <option key={t} value={t}>
              {typeLabels[t]}
            </option>
          ))}
        </select>

        {/* Move up */}
        <button
          type="button"
          onClick={onMoveUp}
          disabled={isFirst}
          className="inline-flex items-center justify-center rounded p-0.5 text-foreground-muted hover:text-foreground disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Move block up"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
          </svg>
        </button>

        {/* Move down */}
        <button
          type="button"
          onClick={onMoveDown}
          disabled={isLast}
          className="inline-flex items-center justify-center rounded p-0.5 text-foreground-muted hover:text-foreground disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Move block down"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center justify-center rounded p-0.5 text-foreground-muted hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Delete block"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

Block.propTypes = {
  block: PropTypes.shape({
    type: PropTypes.oneOf(BLOCK_TYPES).isRequired,
    text: PropTypes.string.isRequired,
  }).isRequired,
  onChange: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onMoveUp: PropTypes.func.isRequired,
  onMoveDown: PropTypes.func.isRequired,
  isFirst: PropTypes.bool.isRequired,
  isLast: PropTypes.bool.isRequired,
};
