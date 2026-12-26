import { StudioIcon } from './StudioIcon.jsx';

export function DeskSearch({ label, value, onChange }) {
  return (
    <label className="desk-search">
      <StudioIcon name="search" />
      <span className="sr-only">{label}</span>
      <input type="search" placeholder={label} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
