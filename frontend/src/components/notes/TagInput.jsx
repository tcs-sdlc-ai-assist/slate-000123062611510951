import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

const MAX_TAGS = 10;
const MAX_TAG_LENGTH = 32;

/**
 * Tag input component — renders tag pills with add/remove.
 */
export function TagInput({ tags, onChange }) {
  const [inputValue, setInputValue] = useState('');

  const addTag = useCallback(
    (raw) => {
      const value = raw.trim().toLowerCase();
      if (!value) return;
      if (value.length > MAX_TAG_LENGTH) return;
      if (tags.length >= MAX_TAGS) return;
      if (tags.includes(value)) return;
      onChange([...tags, value]);
      setInputValue('');
    },
    [tags, onChange],
  );

  const removeTag = useCallback(
    (index) => {
      onChange(tags.filter((_, i) => i !== index));
    },
    [tags, onChange],
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTag(inputValue);
      }
      if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
        removeTag(tags.length - 1);
      }
    },
    [inputValue, addTag, removeTag, tags.length],
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      {tags.map((tag, index) => (
        <span
          key={tag}
          className={clsx(
            'inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-semibold',
            'bg-secondary-500/15 text-secondary-400 ring-1 ring-inset ring-secondary-500/30',
          )}
        >
          {tag}
          <button
            type="button"
            onClick={() => removeTag(index)}
            className="ml-0.5 inline-flex items-center justify-center rounded-full hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Remove tag ${tag}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-3 w-3"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </span>
      ))}

      {tags.length < MAX_TAGS && (
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add tag…"
          maxLength={MAX_TAG_LENGTH}
          className={clsx(
            'min-w-[80px] flex-1 border-none bg-transparent px-1 py-0.5 text-sm text-foreground',
            'placeholder:text-foreground-muted focus:outline-none focus:ring-0',
          )}
          aria-label="Add tag"
        />
      )}
    </div>
  );
}

TagInput.propTypes = {
  tags: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
};
