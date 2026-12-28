import { useEffect, useRef, useState } from 'react';
import { StudioIcon } from './StudioIcon.jsx';
import { AuthorizedImage } from './AuthorizedImage.jsx';
import { usePhotoSwipe } from '../hooks/usePhotoSwipe.js';

export function ExpandPhoto({ id, onClick }) {
  return (
    <button
      type="button"
      className="photo-expand"
      aria-haspopup="dialog"
      aria-label={'Xem lớn ảnh ' + id}
      onClick={onClick}
    >
      <StudioIcon name="expand" />
    </button>
  );
}

export function PhotoViewer({ photos, initialIndex, origin, dismiss }) {
  const dialog = useRef(null);
  const opener = useRef(null);
  const [{ index, direction }, setSlide] = useState({ index: initialIndex, direction: 0 });
  const photo = photos[index] || photos[0];
  function move(delta) {
    if (delta && photos.length > 1) {
      setSlide(({ index: i }) => ({ index: (i + delta + photos.length) % photos.length, direction: Math.sign(delta) }));
    }
  }
  const swipe = usePhotoSwipe(move);

  useEffect(() => {
    const panel = dialog.current;
    opener.current = document.activeElement;
    panel.showModal();
    if (origin && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const frame = panel.querySelector('.viewer-image').getBoundingClientRect();
      if (frame.width > 0 && frame.height > 0) {
        panel.style.setProperty('--from-x', origin.left + origin.width / 2 - frame.left - frame.width / 2 + 'px');
        panel.style.setProperty('--from-y', origin.top + origin.height / 2 - frame.top - frame.height / 2 + 'px');
        panel.style.setProperty(
          '--from-scale',
          Math.min(0.85, origin.width / frame.width, origin.height / frame.height),
        );
      }
    }
    return () => panel.close();
  }, [origin]);

  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  }

  return (
    <dialog
      className="portfolio-preview-panel"
      aria-labelledby="portfolio-preview-title"
      ref={dialog}
      onKeyDown={navigate}
      onClose={(event) => {
        if (event.currentTarget.open) return;
        dismiss();
        // Native dialogs normally return focus. Recover only when the browser dropped it.
        if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true });
      }}
    >
      <header>
        <span>GradStudio</span>
        <button type="button" aria-label="Đóng ảnh" onClick={() => dialog.current.close()}>
          <StudioIcon name="close" />
        </button>
      </header>
      <div className="viewer-image" {...swipe}>
        {photo.url.startsWith('/api/') ? (
          <AuthorizedImage key={photo.url} src={photo.url} alt={photo.alt} />
        ) : (
          <img key={photo.id} data-direction={origin ? direction : undefined} src={photo.url} alt={photo.alt} />
        )}
      </div>
      {photos.length > 1 && photos.length <= 8 && photos.every((item) => item.url.startsWith('/art/')) && (
        <div role="group" aria-label="Chọn ảnh trong album" className="viewer-strip">
          {photos.map((item, i) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={i === index}
              aria-label={item.title || item.alt}
              onClick={() => move(i - index)}
            >
              <img src={item.url} alt="" />
            </button>
          ))}
        </div>
      )}
      <footer>
        <div aria-live="polite" aria-atomic="true">
          <span>
            {index + 1} / {photos.length}
          </span>
          <h3 id="portfolio-preview-title">{photo.title || photo.id}</h3>
        </div>
        {photos.length > 1 && (
          <>
            <button type="button" aria-label="Ảnh trước" onClick={() => move(-1)}>
              <StudioIcon name="prev" />
            </button>
            <button type="button" aria-label="Ảnh sau" onClick={() => move(1)}>
              <StudioIcon name="next" />
            </button>
          </>
        )}
      </footer>
    </dialog>
  );
}
