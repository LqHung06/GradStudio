import { revealOnce } from '../utils/revealOnce.js';

export function StudioAccent({ children }) {
  return (
    <em className="studio-accent" ref={revealOnce}>
      {children}
      <svg viewBox="0 0 240 18" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength="1" d="M3 14 Q85 -1 230 6 C254 8 183 8 141 15" />
      </svg>
    </em>
  );
}
