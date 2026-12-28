import { useRef } from 'react';
import { StudioIcon } from './StudioIcon.jsx';

export function DeskSearch({ label, value, onChange, inputRef }) {
  const localRef = useRef(null);
  const input = inputRef ?? localRef;
  return (
    <div className="desk-search">
      <StudioIcon name="search" />
      <input
        ref={input}
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button
          type="button"
          className="clear-search"
          aria-label="Xóa tìm kiếm"
          onClick={() => {
            onChange('');
            input.current.focus();
          }}
        >
          <StudioIcon name="close" />
        </button>
      )}
    </div>
  );
}
